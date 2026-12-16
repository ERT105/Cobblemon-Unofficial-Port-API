/**
 * Chest screens for add-ons (API 3): menus drawn inside a chest's inventory
 * screen, the technique Cobblemon Bedrock uses for its PC, Pokédex and battle
 * screens. Unlike a form, the screen updates live: no closing and reopening on
 * every tap, which is what makes menus feel slow on phones.
 *
 * How it works (the same engine as Cobblemon Bedrock's, `docs/CHEST_SCREENS.md`):
 * - A script can't open a container. Only a player tapping an entity with an
 *   inventory can. So while the player holds your item (or looks at your
 *   block), an invisible entity (`cooblemon:addon_screen`, 54 slots) is kept
 *   between them and what they look at: the tap lands on it and the game opens
 *   its inventory.
 * - Each slot is a piece of your screen. The item in it is named with what to
 *   draw: a texture path or a translation key. Your resource pack's UI reads
 *   that name (`#hover_text`) and draws it.
 * - Tapping a button takes the item out of its slot. Every two ticks the engine
 *   checks which slot was emptied, calls your `action`, and rewrites only the
 *   slots that changed.
 * - There's no close event: with the screen open the player can't walk or turn,
 *   so if they do, they closed it.
 *
 * Several add-ons (and Cobblemon Bedrock itself) can use this at once: each
 * engine only handles the entities it tagged.
 */

import {
  Block,
  Container,
  Entity,
  EntityInventoryComponent,
  InputMode,
  ItemStack,
  Player,
  system,
  Vector3,
  world,
} from "@minecraft/server";
import { EVENT_PREFIX } from "./protocol.generated.js";

/** The invisible 54-slot entity Cobblemon Bedrock provides for add-on screens. */
export const ADDON_SCREEN_ENTITY = "cooblemon:addon_screen";
/** Slot item that draws something: its name is the texture path or text. */
export const CHEST_SLOT_ITEM = "cooblemon:ui_slot";
/** Slot item that draws nothing. */
export const CHEST_EMPTY_ITEM = "cooblemon:ui_empty";
/** Name of a slot that draws nothing (what `names` can return for "empty"). */
export const CHEST_EMPTY_NAME = "~v~";

const UI_ITEMS = new Set<string>([CHEST_SLOT_ITEM, CHEST_EMPTY_ITEM]);
const HELD_DISTANCE = 1.6;
/** How far a block can be tapped: a little over 5 (measured at 5.57). */
const BLOCK_REACH = 6;
/**
 * The furthest from the head the entity goes in front of a block. Entities
 * can only be tapped from about 3 blocks, blocks from about 5: stuck to the
 * block, the entity was out of reach from about 3.5 blocks and the tap went to
 * the block. Two blocks out on the same line of sight, it gets the tap from
 * anywhere the block can be reached.
 */
const BLOCK_FRONT_MAX = 2;
const PARK_TICKS = 20 * 10;
const PARK_HEIGHT = 20;
const REFRESH_EVERY = 20;
const MAX_IDLE_TICKS = 20 * 600;
const MIN_FRONT = 0.35;
const FRONT_MARGIN = 0.5;

export interface ChestScreenDefinition<S> {
  /** Your add-on's namespace: the engine tags its entities with it. */
  addon: string;
  /**
   * The name given to the entity. Your `chest_screen.json` variant recognizes
   * the screen by it: use an invisible mark unique to your add-on and screen
   * (for example `§c§n§1`).
   */
  title: string;
  /** Entity with the inventory. Default `cooblemon:addon_screen` (54 slots). */
  entity?: string;
  /** Items that open it while held in the main hand. */
  items?: string[];
  /** Blocks that open it while looked at (from as far as the player can tap a block). */
  blocks?: string[];
  /** Whether this player can use it right now (default: yes). */
  enabledFor?(player: Player): boolean;
  /** Fresh state when the screen is about to open. `block` is the block looked at, if any. */
  newState(player: Player, block: Block | null): S;
  onOpen?(player: Player, state: S): void;
  onClose?(player: Player, state: S): void;
  /** The name of every slot: a texture path, a translation key, or `CHEST_EMPTY_NAME`. */
  names(player: Player, state: S): string[];
  /** Slots that are buttons. */
  touchable(state: S): number[];
  /** A button was tapped. Return `"close"` to close the screen. */
  action(player: Player, state: S, slot: number): "close" | void;
}

type Def = ChestScreenDefinition<unknown> & { entity: string };
type Target = { def: Def; block: Block | null; pos: Vector3 };
interface Anchor {
  entity: Entity;
  def: Def;
  block: Block | null;
  parkedSince?: number;
}
interface Session {
  def: Def;
  state: unknown;
  drawn: Map<number, string>;
  position: Vector3;
  view: Vector3;
  since: number;
}

const screens: Def[] = [];
const anchors = new Map<string, Anchor>();
const sessions = new Map<string, Session>();
/** Players in a Cobblemon battle: their battle screen has the front of the camera. */
const battling = new Set<string>();
/** Players already told that their full inventory keeps the screen closed. */
const warned = new Set<string>();
let started = false;

/** The tag on every entity this engine owns: other engines leave them alone. */
const ownTag = (def: Def) => `cobblemon_api_screen:${def.addon}`;

/** Registers a chest screen. Call it when your script loads. */
export function registerChestScreen<S>(def: ChestScreenDefinition<S>): void {
  if (!def.items?.length && !def.blocks?.length) {
    throw new Error("cobblemon-bedrock-api: a chest screen needs `items` or `blocks` to open it");
  }
  screens.push({ ...(def as ChestScreenDefinition<unknown>), entity: def.entity ?? ADDON_SCREEN_ENTITY });
  start();
}

/** Whether the player has one of your chest screens open. */
export function hasOpenChestScreen(player: Player): boolean {
  return sessions.has(player.id);
}

/** Closes the player's screen: removing the entity is the only way to close a container. */
export function closeChestScreen(player: Player): void {
  endSession(player);
  removeAnchor(player.id);
}

/** Redraws the player's open screen, for changes made from outside it. */
export function redrawChestScreen(player: Player): void {
  const session = sessions.get(player.id);
  const container = containerOf(anchors.get(player.id)?.entity);
  if (session && container) draw(container, session, player);
}

// —— Drawing ——

function containerOf(entity: Entity | undefined): Container | undefined {
  try {
    return (entity?.getComponent(EntityInventoryComponent.componentId) as EntityInventoryComponent | undefined)?.container;
  } catch {
    return undefined;
  }
}

function stackFor(name: string): ItemStack {
  if (!name || name === CHEST_EMPTY_NAME) return new ItemStack(CHEST_EMPTY_ITEM, 1);
  const stack = new ItemStack(CHEST_SLOT_ITEM, 1);
  stack.nameTag = name.slice(0, 250);
  return stack;
}

function holds(container: Container, slot: number, name: string): boolean {
  const item = container.getItem(slot);
  if (!item) return false;
  if (!name || name === CHEST_EMPTY_NAME) return item.typeId === CHEST_EMPTY_ITEM;
  return item.typeId === CHEST_SLOT_ITEM && item.nameTag === name.slice(0, 250);
}

function draw(container: Container, session: Session, player: Player, all = false): void {
  if (all) session.drawn.clear();
  let names: string[];
  try {
    names = session.def.names(player, session.state);
  } catch (err) {
    console.warn(`[${session.def.addon}] chest screen: ${String(err)}`);
    return;
  }
  for (let i = 0; i < container.size; i++) {
    const name = names[i] || CHEST_EMPTY_NAME;
    // Check the item actually there, not just what was written: two quick taps
    // can swap two buttons without emptying either.
    if (!all && session.drawn.get(i) === name && holds(container, i, name)) continue;
    container.setItem(i, stackFor(name));
    session.drawn.set(i, name);
  }
}

/** Takes back the UI items a tap left in the player's inventory or cursor. */
function cleanPlayer(player: Player): void {
  try {
    const inv = (player.getComponent(EntityInventoryComponent.componentId) as EntityInventoryComponent | undefined)?.container;
    if (inv) {
      for (let i = 0; i < inv.size; i++) {
        const id = inv.getItem(i)?.typeId;
        if (id && UI_ITEMS.has(id)) inv.setItem(i, undefined);
      }
    }
  } catch {
    // ignore
  }
  try {
    const cursor = player.getComponent("minecraft:cursor_inventory") as { item?: ItemStack; clear(): void } | undefined;
    if (cursor?.item && UI_ITEMS.has(cursor.item.typeId)) cursor.clear();
  } catch {
    // ignore
  }
}

// —— Full inventory ——

/**
 * Whether taps on a screen wouldn't work for this player. With a mouse, a tap
 * takes the button's item to the cursor. On touch and with a controller the
 * game moves it to the inventory: when that's full nothing moves, no button
 * answers and the menu looks frozen. So the screen doesn't open.
 */
function inventoryBlocked(player: Player): boolean {
  try {
    if (player.inputInfo.lastInputModeUsed === InputMode.KeyboardAndMouse) return false;
    const inv = (player.getComponent(EntityInventoryComponent.componentId) as EntityInventoryComponent | undefined)?.container;
    return inv !== undefined && inv.emptySlotsCount === 0;
  } catch {
    return false;
  }
}

/** Says why it doesn't open, with Cobblemon Bedrock's own text (1.8.16 or later). */
function warnFull(player: Player): void {
  try {
    player.onScreenDisplay.setActionBar({ translate: "cooblemon.message.chest_screen.inventory_full" });
  } catch {
    // ignore
  }
}

// —— Keeping the entity in front ——

function heldItemId(player: Player): string | undefined {
  try {
    return (player.getComponent(EntityInventoryComponent.componentId) as EntityInventoryComponent | undefined)?.container?.getItem(
      player.selectedSlotIndex
    )?.typeId;
  } catch {
    return undefined;
  }
}

function frontOfView(player: Player): Vector3 {
  const o = player.getHeadLocation();
  const v = player.getViewDirection();
  let d = HELD_DISTANCE;
  try {
    // In front of the first thing in the way, or the tap would hit it.
    for (const hit of player.getEntitiesFromViewDirection({ maxDistance: HELD_DISTANCE + FRONT_MARGIN })) {
      if (hit.entity.id === player.id || screens.some((s) => s.entity === hit.entity.typeId)) continue;
      d = Math.min(d, hit.distance - FRONT_MARGIN);
    }
  } catch {
    // ignore
  }
  d = Math.max(MIN_FRONT, d);
  return { x: o.x + v.x * d, y: o.y + v.y * d - 0.4, z: o.z + v.z * d };
}

function heldTarget(player: Player): Target | null {
  if (player.isSneaking || battling.has(player.id)) return null;
  const id = heldItemId(player);
  if (!id) return null;
  const def = screens.find((s) => s.items?.includes(id));
  if (!def || (def.enabledFor && !def.enabledFor(player))) return null;
  return { def, block: null, pos: frontOfView(player) };
}

function aimedBlock(player: Player): Target | null {
  if (player.isSneaking || battling.has(player.id)) return null;
  const found: { def?: Def } = {};
  const hit = aimedCell(player, (block) => {
    found.def = screens.find((s) => s.blocks?.includes(block.typeId));
    return Boolean(found.def);
  });
  const def = found.def;
  if (!def || !hit) return null;
  if (def.enabledFor && !def.enabledFor(player)) return null;
  // On the line of sight, just before the point looked at and never more than
  // BLOCK_FRONT_MAX from the head. The entity's origin is at its feet: -0.4
  // puts the line through the middle of its 0.8 box.
  const o = player.getHeadLocation();
  const v = player.getViewDirection();
  const d = Math.max(MIN_FRONT, Math.min(cellEntry(o, v, hit.block.location) - 0.45, BLOCK_FRONT_MAX));
  return { def, block: hit.block, pos: { x: o.x + v.x * d, y: o.y + v.y * d - 0.4, z: o.z + v.z * d } };
}

/**
 * Distance from `o`, along `v`, at which the line enters the block's cell (the
 * 1×1×1 cube at `cell`). Measured on the cell, not on the ray's hit point:
 * with the hit point, looking diagonally at an edge put the entity behind the
 * face and the tap went to the block. A block never leaves its cell, so the
 * entry is always at or before the face that is tapped.
 */
function cellEntry(o: Vector3, v: Vector3, cell: Vector3): number {
  let near = 0;
  let far = Infinity;
  for (const axis of ["x", "y", "z"] as const) {
    const min = cell[axis];
    const max = min + 1;
    if (Math.abs(v[axis]) < 1e-9) {
      if (o[axis] < min || o[axis] > max) return BLOCK_FRONT_MAX + 0.45;
      continue;
    }
    let t1 = (min - o[axis]) / v[axis];
    let t2 = (max - o[axis]) / v[axis];
    if (t1 > t2) [t1, t2] = [t2, t1];
    near = Math.max(near, t1);
    far = Math.min(far, t2);
  }
  return near <= far ? near : BLOCK_FRONT_MAX + 0.45;
}

/**
 * Redstone controls. The block ray goes through them and found the block
 * behind: the entity was placed in front and the tap opened the screen instead
 * of pulling the lever.
 */
const CONTROL_BLOCK = /^minecraft:(lever|[a-z_]*button|(un)?powered_(repeater|comparator)|daylight_detector(_inverted)?)$/;

function aimsAtControl(player: Player): boolean {
  try {
    const hit = player.getBlockFromViewDirection({ maxDistance: BLOCK_REACH, includePassableBlocks: true });
    return Boolean(hit?.block && CONTROL_BLOCK.test(hit.block.typeId));
  } catch {
    return false;
  }
}

/**
 * The first block on the line of sight that `accepts` takes, up to
 * BLOCK_REACH. The game's ray comes first; when it gives no block that
 * qualifies, the cells on the line of sight are walked one by one
 * (Amanatides-Woo), up to where the ray found something (so walls still block
 * the view) or up to the reach if it found nothing. Looking diagonally, the
 * script ray sometimes returns nothing even though the player has the block in
 * the crosshair and the game hands the tap to it: without a block the entity
 * was never placed and the tap went to the block.
 */
function aimedCell(player: Player, accepts: (block: Block) => boolean): { block: Block } | undefined {
  if (aimsAtControl(player)) return undefined;
  const o = player.getHeadLocation();
  const v = player.getViewDirection();
  let limit = BLOCK_REACH;
  try {
    const hit = player.getBlockFromViewDirection({ maxDistance: BLOCK_REACH, includePassableBlocks: false });
    if (hit?.block) {
      if (accepts(hit.block)) return { block: hit.block };
      limit = Math.min(limit, cellEntry(o, v, hit.block.location) + 0.01);
    }
  } catch {
    // Chunk half loaded: try the cells.
  }
  const cell = { x: Math.floor(o.x), y: Math.floor(o.y), z: Math.floor(o.z) };
  const step = { x: Math.sign(v.x), y: Math.sign(v.y), z: Math.sign(v.z) };
  const next = { x: Infinity, y: Infinity, z: Infinity };
  const delta = { x: Infinity, y: Infinity, z: Infinity };
  for (const axis of ["x", "y", "z"] as const) {
    if (step[axis] === 0) continue;
    delta[axis] = Math.abs(1 / v[axis]);
    next[axis] = ((step[axis] > 0 ? cell[axis] + 1 : cell[axis]) - o[axis]) / v[axis];
  }
  let t = 0;
  while (t <= limit) {
    try {
      const block = player.dimension.getBlock(cell);
      if (block && accepts(block)) return { block };
    } catch {
      return undefined;
    }
    const axis = next.x <= next.y && next.x <= next.z ? "x" : next.y <= next.z ? "y" : "z";
    t = next[axis];
    next[axis] += delta[axis];
    cell[axis] += step[axis];
  }
  return undefined;
}

function removeAnchor(playerId: string): void {
  const anchor = anchors.get(playerId);
  anchors.delete(playerId);
  try {
    if (anchor?.entity.isValid) anchor.entity.remove();
  } catch {
    // ignore
  }
}

const moved = (a: Vector3, b: Vector3, limit: number): boolean =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) > limit;

/** Moves the entity out of the way instead of removing it: respawning it is slow to reach the client. */
function parkAnchor(player: Player, anchor: Anchor): void {
  if (anchor.parkedSince !== undefined) {
    if (system.currentTick - anchor.parkedSince > PARK_TICKS) removeAnchor(player.id);
    return;
  }
  anchor.parkedSince = system.currentTick;
  const { x, y, z } = player.location;
  let parkY = y + PARK_HEIGHT;
  try {
    if (parkY > player.dimension.heightRange.max - 2) parkY = y - PARK_HEIGHT;
    anchor.entity.teleport({ x, y: parkY, z });
  } catch {
    removeAnchor(player.id);
  }
}

function placeAnchor(player: Player, target: Target): void {
  let anchor = anchors.get(player.id);
  let sameDimension = true;
  try {
    sameDimension = !anchor || anchor.entity.dimension.id === player.dimension.id;
  } catch {
    sameDimension = false;
  }
  if (anchor && (anchor.def !== target.def || !anchor.entity.isValid || !sameDimension)) {
    removeAnchor(player.id);
    anchor = undefined;
  }
  if (!anchor) {
    let entity: Entity;
    try {
      entity = player.dimension.spawnEntity(target.def.entity, target.pos);
    } catch {
      return;
    }
    try {
      // With the name already set, the client knows the title when it opens.
      entity.nameTag = target.def.title;
      entity.addTag(ownTag(target.def));
      entity.addEffect("invisibility", 20000000, { showParticles: false });
    } catch {
      // ignore
    }
    anchor = { entity, def: target.def, block: target.block };
    anchors.set(player.id, anchor);
    const container = containerOf(entity);
    if (container) {
      draw(
        container,
        {
          def: target.def,
          state: target.def.newState(player, target.block),
          drawn: new Map(),
          position: player.location,
          view: player.getViewDirection(),
          since: system.currentTick,
        },
        player,
        true
      );
    }
  }
  anchor.block = target.block;
  anchor.parkedSince = undefined;
  try {
    if (moved(anchor.entity.location, target.pos, 0.002)) anchor.entity.teleport(target.pos);
  } catch {
    // ignore
  }
}

function endSession(player: Player): void {
  const session = sessions.get(player.id);
  if (!session) return;
  sessions.delete(player.id);
  cleanPlayer(player);
  try {
    session.def.onClose?.(player, session.state);
  } catch (err) {
    console.warn(`[${session.def.addon}] chest screen: ${String(err)}`);
  }
}

// —— Loop ——

function tickPlayer(player: Player): void {
  const session = sessions.get(player.id);
  if (!session) {
    // A held item wins over the block looked at: it's held for that.
    let target = heldTarget(player) ?? aimedBlock(player);
    if (!target) warned.delete(player.id);
    else if (inventoryBlocked(player)) {
      // Once when they get to it; tapping says it again (`start`).
      if (!warned.has(player.id)) warnFull(player);
      warned.add(player.id);
      target = null;
    } else warned.delete(player.id);
    const anchor = anchors.get(player.id);
    if (target) placeAnchor(player, target);
    else if (anchor) parkAnchor(player, anchor);
    return;
  }

  // With the screen open the player can't walk or turn: if they did, they
  // closed it. But not always: on a phone the gyroscope can turn the camera,
  // and something can push the player. Ending only the session left the screen
  // open with nobody answering its buttons, so the entity goes too: that
  // really closes it, and if it was closed already nobody notices.
  const v = player.getViewDirection();
  const turned = v.x * session.view.x + v.y * session.view.y + v.z * session.view.z < 0.97;
  if (moved(player.location, session.position, 0.6) || turned || battling.has(player.id)) {
    closeChestScreen(player);
    return;
  }
  // Item screens: without the item in hand, closed. Otherwise after Esc the
  // entity would stay in front of the camera and catch the next tap.
  if (session.def.items?.length && !session.def.blocks?.length) {
    const held = heldItemId(player);
    if (!held || !session.def.items.includes(held)) {
      closeChestScreen(player);
      return;
    }
  }

  const container = containerOf(anchors.get(player.id)?.entity);
  if (!container) {
    endSession(player);
    return;
  }

  // Which button was tapped? The one that lost its item.
  const touched = session.def.touchable(session.state).find((i) => {
    const id = container.getItem(i)?.typeId;
    return !id || !UI_ITEMS.has(id);
  });
  if (touched !== undefined) {
    cleanPlayer(player);
    session.since = system.currentTick;
    let result: "close" | void = undefined;
    try {
      result = session.def.action(player, session.state, touched);
    } catch (err) {
      console.warn(`[${session.def.addon}] chest screen: ${String(err)}`);
    }
    if (result === "close") {
      closeChestScreen(player);
      return;
    }
    // The action filled the last slot (a shop): no button would answer now.
    if (inventoryBlocked(player)) {
      closeChestScreen(player);
      warnFull(player);
      return;
    }
    session.drawn.delete(touched);
    draw(container, session, player);
    return;
  }

  // A decoration slot was dragged away: put it back.
  for (let i = 0; i < container.size; i++) {
    const id = container.getItem(i)?.typeId;
    if (!id || !UI_ITEMS.has(id)) {
      cleanPlayer(player);
      draw(container, session, player);
      return;
    }
  }

  const idle = system.currentTick - session.since;
  if (idle <= MAX_IDLE_TICKS && idle >= REFRESH_EVERY && idle % REFRESH_EVERY < 2) draw(container, session, player);
}

function start(): void {
  if (started) return;
  started = true;

  // Only the player's own entity opens. Someone else's would let them press
  // another player's buttons. Entities of other engines aren't ours to judge.
  world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
    const def = screens.find((s) => event.target.typeId === s.entity && event.target.hasTag(ownTag(s)));
    if (!def) return;
    if (anchors.get(event.player.id)?.entity.id !== event.target.id) event.cancel = true;
  });

  world.afterEvents.playerInteractWithEntity.subscribe(({ player, target }) => {
    const anchor = anchors.get(player.id);
    if (!anchor || anchor.entity.id !== target.id) return;
    const container = containerOf(target);
    if (!container) return;
    let session = sessions.get(player.id);
    if (!session || session.def !== anchor.def) {
      session = {
        def: anchor.def,
        state: anchor.def.newState(player, anchor.block),
        drawn: new Map(),
        position: player.location,
        view: player.getViewDirection(),
        since: system.currentTick,
      };
      sessions.set(player.id, session);
      try {
        anchor.def.onOpen?.(player, session.state);
      } catch {
        // ignore
      }
    }
    session.position = player.location;
    session.view = player.getViewDirection();
    session.since = system.currentTick;
    draw(container, session, player, true);
  });

  // A tap that got to the item or block and not to the entity. Either the
  // inventory is full, and it's said again, or the player tapped before the
  // entity was there: it's placed now, so the next tap opens the screen.
  const tapped = (player: Player): void => {
    if (sessions.has(player.id)) return;
    const target = heldTarget(player) ?? aimedBlock(player);
    if (!target) return;
    if (inventoryBlocked(player)) {
      warned.add(player.id);
      warnFull(player);
    } else placeAnchor(player, target);
  };
  world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
    if (screens.some((s) => s.items?.includes(itemStack.typeId))) tapped(source);
  });
  world.afterEvents.playerInteractWithBlock.subscribe(({ player, block }) => {
    if (screens.some((s) => s.blocks?.includes(block.typeId))) tapped(player);
  });

  system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
      try {
        tickPlayer(player);
      } catch (err) {
        console.warn(`cobblemon-bedrock-api chest screen: ${String(err)}`);
      }
    }
  }, 2);

  // Cobblemon Bedrock's battle screen takes the front of the camera.
  system.afterEvents.scriptEventReceive.subscribe((event) => {
    if (event.id !== `${EVENT_PREFIX}battle_start` && event.id !== `${EVENT_PREFIX}battle_end`) return;
    try {
      const data = JSON.parse(event.message) as { players?: Array<{ id: string }> };
      for (const p of data.players ?? []) {
        if (event.id.endsWith("battle_start")) battling.add(p.id);
        else battling.delete(p.id);
      }
    } catch {
      // ignore
    }
  });

  world.afterEvents.playerLeave.subscribe(({ playerId }) => {
    sessions.delete(playerId);
    battling.delete(playerId);
    warned.delete(playerId);
    removeAnchor(playerId);
  });

  // Dying with the screen open: the session and the entity stayed where the
  // player died, and after respawning their taps got nowhere.
  world.afterEvents.entityDie.subscribe(({ deadEntity }) => {
    if (deadEntity.typeId === "minecraft:player") closeChestScreen(deadEntity as Player);
  });
  world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
    if (!initialSpawn) closeChestScreen(player);
  });

  // Entities left over from a world closed with a screen open.
  world.afterEvents.worldLoad.subscribe(() => {
    for (const dim of ["overworld", "nether", "the_end"]) {
      try {
        for (const def of screens) {
          for (const e of world.getDimension(dim).getEntities({ type: def.entity, tags: [ownTag(def)] })) e.remove();
        }
      } catch {
        // ignore
      }
    }
  });
}
