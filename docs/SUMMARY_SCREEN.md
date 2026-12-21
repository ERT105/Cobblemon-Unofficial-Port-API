# The party summary as a chest screen

How Cobblemon Bedrock's own party summary is built, how it keeps itself up to
date, and how to build one like it in your add-on (for example, a Rotom Phone)
with the library. Read [Chest screens](CHEST_SCREENS.md) first: this page
assumes you know `registerChestScreen`.

## Short version

- **Cobblemon Bedrock's summary updates itself.** While it's open it reads the
  party again after every tap and **once a second**. If your add-on changes a
  Pokémon with `setMove`, `updatePokemon` or anything else, the open summary
  shows the change within a second. You don't have to tell it anything, and
  there is no call for it.
- **Your own summary has to fetch the data itself.** `names()` must be
  synchronous and cheap, but `pokemonDetails` and `learnableMoves` answer a
  tick later at the earliest. So keep the answers in the state, draw from the
  state, and call `redrawChestScreen(player)` when a new answer arrives. The
  library calls `names()` again after every tap and once a second, but that
  only redraws what is already in your state: it doesn't fetch anything.

## How Cobblemon Bedrock's summary is built

### Opening it

- The item is **Party Summary** (`cooblemon:party_summary`). While the player
  holds it, an invisible entity, `cooblemon:summary_screen`, stays in front of
  their camera. Tapping opens its inventory, and that inventory is the screen.
- The entity's name is `§c§s§m§r`: only formatting codes, so nothing shows.
  `chest_screen.json` recognizes the screen by that name and swaps in the
  summary's layout.
- Players who chose the simple menu for the summary get the form version
  instead, and the item opens that.

### One slot, one piece of the screen

Every visible piece is one inventory slot: the name, the level, each move's
name, each party portrait, every button. The script fills each slot with an
invisible item **named with what to draw**:

| The name is | What the UI does |
| --- | --- |
| A texture path (`textures/ui/summary/...`, a Pokémon sprite) | Draws the image. |
| A translation key (`cooblemon.ui.status.par`, a move's `nameKey`) | Draws the text, in each player's language (`"localize": true`). |
| `§r` + plain text (`§r42`, `§r35/35`, a nickname) | Draws the text as it is. The `§r` stops JSON UI reading a string of only digits as a number. |
| `~v~` (empty) | Draws nothing. |

The slots are handed out in order, a block per element. These are the main
blocks (from 0, in this order):

| Block | Slots |
| --- | --- |
| Tabs (Info, Moves, Stats, Marks) | 4 |
| `MODE`: what's on screen, as words | 1 |
| Party column: sprite, name, level, ball, gender, plate, HP bar | 6 each |
| Party swap button, back button | 1 each |
| Frame: name, gender, level, portrait, ball, status, status text, held item, item visible, item icon, item toggle, type plate, type A, type B, evolve | 1 each |
| Markings | 6 |
| Info tab: dex number, species, type A, type B, trainer, nature, ability, ability description, experience, to next level, size icon | 1 each |
| Moves tab: name, bar, PP, type, category, swap, up, down | 4 each |
| Selected move: power, accuracy, category name, description | 1 each |
| Move list (when changing a move): name, bar, PP, type, category, power, accuracy, effect chance | 5 each, plus page up and down |
| Stats tab: value per stat, ride name per stat, mode buttons | 6, 6, 5 |
| "Other" mode rows: value, label, percent, bar | 3 each |
| Stat chart wedges | 6 |
| Marks tab: name, grid, selected, description, title | 1, 30, 1, 1, 1 |
| Add-on buttons, shiny icon, single type, mark grid arrows | 1 each |

The total is rounded up to a multiple of 9, like the rows of a chest.

### State goes in the names

The UI can't see the script's state. It only sees the slot names. So the
script writes the state into them, and the UI shows or hides parts by
checking whether a name **contains** a word. In JSON UI that check is
`(not ((#hover_text - 'word') = #hover_text))`.

- **A suffix on one slot.** `@` means "selected": the open tab, the Pokémon
  being viewed, the selected move. `*` means "picked to swap" in the party
  column. Example: `textures/ui/summary/tab_moves@`.
- **The `MODE` slot**, a list of words for the whole screen:
  - the open tab: `info`, `moves`, `stats` or `marks`;
  - `swap` while the move list is open (it takes the party column's place);
  - `sub_base`, `sub_ivs`, `sub_evs`, `sub_ride` or `sub_other` for the stats
    mode;
  - `nup_<k>` and `ndn_<k>` for a stat raised or lowered by the nature
    (`k` = 0–5).

  Example: `moves swap`, or `stats sub_base nup_1 ndn_4`.
- **Things that change in steps are pre-drawn images**, one per step: the HP
  bar is `hpbar/hp_<width in pixels>`, and each wedge of the stat chart is
  `chart/w<k>_<corner a>_<corner b>`.

### Taps

- `touchable()` lists the slots that are buttons.
- A tap takes the item out of its slot. Every two ticks the engine looks for
  the emptied slot and calls `action(player, state, slot)`.
- `action` changes the state, saves the Pokémon if needed, and returns. The
  engine then calls `names()` and rewrites only the slots whose name changed.
- Some actions return `"close"`: a nickname or the add-on button list needs a
  form, and a form can't open over a chest screen. Evolving also closes it, so
  the evolution animation can be seen.

### Where the data comes from

`names()` reads the party from storage on every call. The state only keeps
what's on screen: the slot being viewed, the tab, the stats mode, the
selected move, the move list page, and so on.

`names()` is called:
- after every tap;
- when the screen opens;
- **every 20 ticks** while it's open, for up to 10 minutes without a tap.

That last one is why changes made from outside (your add-on, a level-up, an
item) show up without anyone touching the screen.

## Building your own summary with the library

The data comes from three API 28 calls:
- `pokemonDetails(player, uuid)`: the whole sheet of one Pokémon;
- `learnableMoves(player, uuid)`: the move lists;
- `setMove(player, uuid, slot, moveId, allowAll?)`: change a move, validated.

For the party column, use `party(player)`. All of them are in the
[Reference](REFERENCE.md#pokémon-details-and-moves).

### The pattern

```js
import { system, world } from "@minecraft/server";
import {
  CHEST_EMPTY_NAME,
  hasOpenChestScreen,
  onCobblemonEvent,
  redrawChestScreen,
  registerAddon,
  registerChestScreen,
} from "./cobblemon-bedrock-api.js";

const cobblemon = registerAddon({ addon: "myaddon" /* … */ });

/** Asks for everything the screen shows and redraws when it arrives. */
async function refresh(player, state) {
  const token = ++state.loading; // only the latest answer counts
  try {
    const { pokemon: party } = await cobblemon.party(player);
    const uuid = state.uuid ?? party[0]?.uuid ?? null;
    const [details, moves] = uuid
      ? await Promise.all([
          cobblemon.pokemonDetails(player, uuid),
          state.tab === "moves" ? cobblemon.learnableMoves(player, uuid) : null,
        ])
      : [null, null];
    if (token !== state.loading || !hasOpenChestScreen(player)) return;
    state.party = party;
    state.uuid = uuid;
    state.details = details?.pokemon ?? null;
    state.moves = moves;
  } catch (error) {
    // The Pokémon may be gone (released, traded): go back to the first one.
    if (token !== state.loading) return;
    state.uuid = null;
  }
  redrawChestScreen(player);
}

registerChestScreen({
  addon: "myaddon",
  title: "§m§y§s§m",
  items: ["myaddon:rotom_phone"],
  newState: () => ({ uuid: null, tab: "info", party: [], details: null, moves: null, loading: 0, busy: false }),
  onOpen: (player, state) => void refresh(player, state),
  names(player, state) {
    const names = new Array(54).fill(CHEST_EMPTY_NAME);
    const p = state.details;
    if (!p) return names; // still loading: draw an empty frame
    // Cobblemon Bedrock's species names are `entity.cooblemon:<species>.name`.
    names[0] = p.nickname ? `§r${p.nickname}` : `entity.cooblemon:${p.species}.name`;
    names[1] = `§r${p.level}`;
    names[2] = p.abilityKey;
    names[3] = `§r${p.hp.current}/${p.hp.max}`;
    p.moves.forEach((move, i) => {
      names[10 + i] = move.nameKey;
      names[14 + i] = `§r${move.pp}/${move.maxPp}`;
    });
    return names;
  },
  touchable: (state) => [/* your buttons */],
  action(player, state, slot) {
    // Change the state here, and ask again for whatever the screen now shows.
    // Don't await in `action`: start the request and return.
  },
});
```

### Keeping it up to date

The library redraws your screen once a second, but it redraws **your state**.
To show a change, the state has to get the new data first:

1. **After your own changes.** When `setMove` resolves, call `refresh`. Don't
   change `state.details` by hand: the answer to `pokemonDetails` is the
   truth, with PP, the bench and the order as Cobblemon Bedrock saved them.

   ```js
   async function changeMove(player, state, slot, moveId) {
     if (state.busy) return; // one change at a time
     state.busy = true;
     try {
       await cobblemon.setMove(player, state.uuid, slot, moveId);
     } catch (reason) {
       player.sendMessage({ translate: "myaddon.phone.move_refused" });
     } finally {
       state.busy = false;
     }
     await refresh(player, state);
   }
   ```

2. **After changes made elsewhere.** Listen to the events that change what
   you show, and refresh if that player has the screen open:

   ```js
   for (const name of ["level_up", "evolved", "captured", "released", "item_used"]) {
     onCobblemonEvent(name, (e) => {
       const player = world.getAllPlayers().find((p) => p.id === e.player?.id);
       if (player && hasOpenChestScreen(player)) void refresh(player, stateOf(player));
     });
   }
   ```

   Keep your own map from player id to state (fill it in `newState`) to get
   `stateOf(player)`.

3. **For what no event covers** (the player opened Cobblemon Bedrock's
   summary and reordered moves, healed at a Pokémon Center, swapped party
   slots): poll gently while the screen is open, for example every 40 ticks:

   ```js
   system.runInterval(() => {
     for (const player of world.getAllPlayers()) {
       if (hasOpenChestScreen(player)) void refresh(player, stateOf(player));
     }
   }, 40);
   ```

   One request per open screen every two seconds is cheap. Don't poll every
   tick: each call goes through the API and answers a tick later anyway.

### Things that bite

- **Track Pokémon by `uuid`, not by party slot.** The party can be reordered
  while your screen is open. `pokemonDetails` tells you where it is now
  (`place`).
- **`setMove` refuses in battle** and only works on party Pokémon. Hide or
  disable the change button when `battleGimmicks(player).inBattle` is true,
  or show the refusal.
- **In battle, the details are from the end of the last turn**: the same
  data Cobblemon Bedrock's own summary shows.
- **Names are cut at 250 characters.** A long translated description is
  fine, because the slot carries the key, not the text.
- **Digits need `§r`** in front, or JSON UI reads the name as a number and
  the label comes out empty.
- **Text from the player** (nicknames) can carry formatting codes. Strip
  `§.` before showing it if your layout depends on its width.
- **Leave Cobblemon Bedrock's summary alone.** Its entity, title mark and UI
  aren't part of the API and can change between versions. Build your own
  screen with your own title. Both can be open for different players at the
  same time.
