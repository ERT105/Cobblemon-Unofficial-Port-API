# Cobblemon Bedrock API reference

> API **1**. TypeScript types are in `api/dist/types.d.ts`.

## `registerAddon(def)`

| Field | What it is |
| --- | --- |
| `addon` | Your namespace (lowercase letters, digits and `_`). |
| `version` | Your add-on's version, shown in the content log. |
| `moves` | New moves, based on Cobblemon Bedrock's. See [Moves](#moves). |
| `species` | List of species (below). |
| `additions` | Forms and looks for Cobblemon Bedrock species, and bodies for the ones without a model (API 34). See [Additions](#additions-to-cobblemon-bedrock-species). |
| `spawn` | `{ entries, levels }`: where and at what level they spawn. |
| `sprites` | UI textures per variant. |
| `evolutions` | New evolutions for species that aren't yours. |
| `megas`, `megaAccessories` | Mega evolutions for your species (or for Cobblemon Bedrock ones, through `additions`), and the items that work as a Key Stone. See [Megas](#megas). |
| `darkMegaAccessories` | **API 26.** Offhand items that mega evolve only dark Pokémon, without a Mega Stone. See [Mega evolution for dark Pokémon](#mega-evolution-for-dark-pokémon). |
| `megaAnimation` | **API 4.** Your own mega evolution animation in battle. See [Mega animation](#mega-animation). |
| `teraAccessories`, `teraAnimation` | **API 5.** The items that allow Terastallization, and your animation. See [Terastallization](#terastallization). |
| `dynamaxAccessories`, `dynamaxSpots`, `dynamaxAnimation`, `gigantamax`, `dynamaxHeight` | **API 6.** The items and places that allow Dynamax, your animation, and more Gigantamax Pokémon. **API 10:** `dynamaxHeight`, how tall a dynamaxed Pokémon stands. See [Dynamax and Gigantamax](#dynamax-and-gigantamax). |
| `zMoveAccessories`, `zCrystals`, `zSignatures`, `zMoveAnimation` | **API 12.** The Z-Ring, your Z-Crystals and your Z-Move scene. See [Z-Moves](#z-moves). |
| `darkPokemon` | **API 24.** Natural dark Pokémon: how rare, perfect IVs, which groups never are, and how hard to catch. See [Dark Pokémon](#natural-dark-pokémon). |
| `partyItems` | Your items that are used on a party Pokémon. See [Items used on a Pokémon](#items-used-on-a-pokémon). |
| `npcs` | Trainers, merchants, nurses and people who talk. See [NPCs](#npcs). |
| `zones` | Places with their own Pokémon, like your villages. See [Spawn zones](#spawn-zones). |
| `buttons` | Your buttons in the party summary and the PC. See [Buttons in screens](#buttons-in-screens). |
| `onAck` | What to do with the reply. By default, it goes to the content log. |

It's sent when the world loads and whenever Cobblemon Bedrock asks for it,
split into chunks of the message size Cobblemon Bedrock measures. Sending it
again replaces the previous registration.

## Species

Required: `id`, `name`, `nationalPokedexNumber`, `primaryType`, `baseStats`,
`catchRate`, `baseExperienceYield`, `experienceGroup`, `abilities` (at least
one) and `moves.levelUp`.

| Field | Notes |
| --- | --- |
| `id` | `myaddon:species`, the same as its entity. |
| `nationalPokedexNumber` | Outside the official range (2000+) to go at the end of the Pokédex. |
| `primaryType`, `secondaryType` | `normal`, `fire`, `water`… in lowercase. |
| `baseStats`, `evYield` | `hp`, `attack`, `defence`, `specialAttack`, `specialDefence`, `speed`. |
| `experienceGroup` | `fast`, `medium_fast`, `medium_slow`, `slow`, `erratic`, `fluctuating`. |
| `abilities`, `hiddenAbility` | The mod's ids. One with no battle effect gives a warning. |
| `maleRatio` | 0–1, or `null` for genderless. |
| `moves` | `levelUp: [{ level, move }]`, plus `egg`, `tm`, `tutor`. Only moves the engine knows, or [yours](#moves). |
| `evolutions` | Cobblemon format (`variant`, `result`, `requiredContext`, `requirements`). `result` can be yours (`myaddon:x`) or Cobblemon Bedrock's (`raichu`). |
| `preEvolution` | Same as `result`. |
| `forms` | See [Forms](#forms). |
| `baseScale`, `hitbox` | As in Cobblemon. |
| `drops` | `{ amount, entries: [{ item, percentage?, quantityRange?, rarity? }] }`. Cobblemon Bedrock items use `cooblemon:`. |
| `battleClips` | Name → `[animation id, seconds, 1 if it loops]`: `physical`, `special`, `status`, `cry`, `faint`, `recoil`… |
| `locators` | Name → list of `[x, y, z]` in model pixels (`root`, `middle`, `mouth`, `special`…): particles come out of them. |
| `riding` | `{ stats: { LAND\|AIR\|LIQUID: { SPEED: [min, max], … } }, keys }`. The entity must have the `cooblemon:ride_on` component group. |
| `shoulder` | `{ left, right }`: the clip for each shoulder. The entity must have the `cooblemon:shoulder` component group. |

### Forms

`{ name, aspects?, primaryType?, secondaryType?, baseStats?, abilities?,
evolutions?, moves? }`.

- **`name` is the form's id**: its aspect (`alolan`), lowercase and with `_`.
  Not the display name ("Alola").
- `moves` in the mod's format: `"10:confusion"`.
- If your BP has the entity `myaddon:species_<form>`, the form uses it.

## Spawns

```js
spawn: {
  entries: [{ species, form?, biome, biomeTag?, biomeAny?, biomeAll?, biomeNot?,
              habitat?, light?, dimension?, weather?, bucket?, entryWeight?,
              heightMin?, heightMax?, baseBlocks?, nearbyBlocks?, zone? }],
  levels: { "myaddon:species": { min, max } },
}
```

| Field | Values |
| --- | --- |
| `biome` | Biome tag: `forest`, `beach`, `plains`, `taiga`, `jungle`… (Cobblemon's, without `is_`). |
| `habitat` | `land`, `water`, `beach`, `riverbank`, `beach_water`, `seafloor`. |
| `light` | `surface`, `cave`, `day`, `night`. |
| `dimension` | `overworld`, `nether`, `end`. |
| `bucket` | `common`, `uncommon`, `rare`, `ultra-rare`. |
| `form` | A form of the same species, by its id. |
| `zone` | Only inside these zones of yours (a zone id or a list). See [Spawn zones](#spawn-zones). |

Your species don't spawn until Cobblemon Bedrock closes registration (once
every add-on has finished sending).

### Spawn zones

Bedrock can't tell whether a spot is inside a structure, so "only in my
village" can't be said with a biome. A **zone** says it instead: you register
it, mark its center once when the village generates, and your entries with
`zone` only spawn within its radius.

```js
zones: {
  "myaddon:village": { radius: 64 },               // 4 to 128 blocks, default 48
  "myaddon:pond":    { radius: 12, replaceSpawns: true },
},
spawn: {
  entries: [
    { species: "meowth", zone: "myaddon:village", bucket: "common", entryWeight: 9 },
    { species: "myaddon:koi", zone: ["myaddon:pond"], habitat: "water" },
  ],
},
```

- **Any species** works in a zone entry, Cobblemon Bedrock's too: the zone is
  yours, and what spawns in it changes nothing outside. They keep their usual
  levels.
- `biome` is optional in a zone entry. The rest of the conditions (`light`,
  `habitat`, `weather`…) still apply.
- Zone entries **join** the world's spawns there, by weight. With
  `replaceSpawns: true`, only the zone's entries spawn inside it.
- A Habitat block that replaces spawns still wins inside its own radius: the
  player placed it on purpose.
- The world keeps the centers, so a zone works with no block left behind.
  Without your add-on, the centers stay but do nothing; reinstalling it brings
  the zones back.

Mark a center with **`markZone(zone, at)`**, or with a marker block in your
structure: **`zoneMarker(blockId, zones, options?)`** works like
[`npcMarker`](#putting-npcs-in-the-world), with the state `<addon>:zone`, and
marks the zone (or the list of zones) its number says, centered on the block.
Put it in the middle piece of the village. Marking the same zone again within
8 blocks does nothing.

```js
cobblemon.zoneMarker("myaddon:zone_marker", { 0: "myaddon:village", 1: ["myaddon:village", "myaddon:pond"] });
```

`/scriptevent cooblemon:spawn_debug` shows the zones you are standing in, and
which zone each Pokémon came from.

## Sprites

Keyed by `species|form|shiny`: `"myaddon:x||0"` (normal), `"myaddon:x||1"`
(shiny), `"myaddon:x|alolan|0"` (a form).

| Field | Where it shows |
| --- | --- |
| `pc` | PC and party summary. |
| `face` | Battle HP frame. |
| `dex`, `portrait`, `size` | Pokédex: icon, portrait and Size silhouette. Without them, `pc` is used. |
| `glyph` | Party panel: a character from U+F000 to U+F8FF. |

Paths in your add-on's RP, without `.png`. Without a sprite, the UI shows a
Poké Ball.

**The party panel portrait** is a character from a glyph page
`font/glyph_F0.png`…`glyph_F8.png` in your RP: 256×256, 16×16 cells, the face
centered. U+F000 is the first cell of `glyph_F0`. Two add-ons using the same
page overwrite each other: pick one and mention it in your description.

## Moves

New moves are **based on one of Cobblemon Bedrock's**: yours copies all of
its data (target, flags, secondary effects…) and its battle animation, and
changes what you set.

```js
moves: [
  // Surf (the wave, both foes, its animation) turned Electric, with a 20% chance to paralyze.
  { id: "myaddon:surf_shock", basedOn: "surf", name: "Surf Shock", type: "electric", power: 75, effect: "paralyze", effectChance: 20 },
],
```

| Field | Notes |
| --- | --- |
| `id` | Yours: `myaddon:move`. Use it in your species' move lists like any other. |
| `basedOn` | The Cobblemon Bedrock move it copies (`surf`, `swordsdance`…). |
| `name` | Fallback name. Put the real one in your RP: `move.myaddon:move=…` and `move.myaddon:move.desc=…`. |
| `type`, `category`, `power`, `accuracy`, `pp`, `priority` | As in the games. |
| `effect`, `effectChance` | A secondary effect some Cobblemon Bedrock move uses (`paralyze`, `burn`, `poison`, `flinch`, `confusion`…) and its chance; `effect: null` removes the base move's. |
| `boosts`, `selfBoosts` | Stat changes to the target and to the user: `{ atk: -1 }`, with `atk`, `def`, `spa`, `spd`, `spe`, `accuracy`, `evasion` (-6 to 6). `null` removes them. |
| `drainFraction`, `recoilFraction`, `healFraction` | 0–1: share of damage healed, share taken as recoil, share of max HP healed. |
| `critRatio`, `multiHit`, `flags` | Extra crit stages; hits per use (`2` or `[2, 5]`); Showdown flags (`contact`, `sound`…). |

**What isn't copied.** A few moves also have behavior written in code for
their id: Sucker Punch only works if the target is attacking, Counter
returns damage, Protect-like moves… A move based on one of those keeps only
its data part. Base yours on moves whose effect is data (damage, secondary
effects, stat changes, draining, recoil, healing, multi-hit) and it behaves
fully.

Without your add-on, Pokémon that learned your moves keep them saved, but
can't use them until it's installed again.

## Additions to Cobblemon Bedrock species

Like Cobblemon's `species_additions` and resolvers: you can give a
Cobblemon Bedrock species **a new form**, or **a new look for a form it
already has**, without registering a new species.

```js
additions: [
  {
    target: "cyndaquil",
    forms: [
      // An existing form: only its model changes.
      { name: "hisui_bias", entity: "myaddon:cyndaquil_hisui_bias" },
    ],
  },
  {
    target: "pikachu",
    forms: [
      // A new form: its data, its model and the name shown after "Pikachu".
      { name: "surfing", entity: "myaddon:pikachu_surfing", label: "myaddon.form.surfing",
        primaryType: "electric", secondaryType: "water" },
    ],
  },
],
```

| Field | Notes |
| --- | --- |
| `target` | A Cobblemon Bedrock species: `cyndaquil`. Your own species use `forms` instead. |
| `forms[].name` | The form id. If the species already has it (`hisui_bias`, `alolan`…), only its look changes and data fields are ignored with a warning. |
| `forms[].entity` | **Your** entity (`myaddon:…`) with the form's model. From then on that form uses it everywhere: wild spawns, sending it out, evolving, the PC. |
| `forms[].label` | Lang key in your RP for the form's name, for new forms. |
| `forms[].battleClips`, `forms[].locators` | As in a species, for your entity. Clips it doesn't have fall back to the species' (useful when your model keeps the same bones). |
| Other fields | As in [Forms](#forms), for new forms. |

- Only one add-on can change a given form. A second one gets an error.
- Spawns can use a Cobblemon Bedrock species **with a form you added**:
  `{ species: "cyndaquil", form: "hisui_bias", … }`. Levels stay the species'.
- Sprites for those forms go without namespace: `"cyndaquil|hisui_bias|0"`.
- Your entity's behavior file is a full Pokémon entity, like your species'.
  The kit builds it for you from the mod's files.

### Species without a model (`implement`)

*API 34.* Cobblemon Bedrock has the data of every Cobblemon species, but some
have no model: Ultra Beasts, many legendaries and a few others
(`pokedex_entry` answers `available: false` for them). With `implement` your
add-on gives one of them its body:

```js
additions: [
  { target: "kartana", implement: { entity: "myaddon:kartana", battleClips, locators } },
],
spawn: { entries: [{ species: "kartana", biome: "end", bucket: "ultra-rare" }] },
sprites: { "kartana||0": { pc: "…", face: "…" }, "kartana||1": { pc: "…", face: "…" } },
```

| Field | Notes |
| --- | --- |
| `implement.entity` | **Your** entity (`myaddon:…`) with the species' model. A full Pokémon entity, like your species'. |
| `implement.battleClips`, `implement.locators` | As in a species. |
| `implement.baseScale`, `implement.hitbox` | Optional. Override the mod's values for the species. |
| `implement.cry` | Optional. Sound id of its cry in your RP. Defaults to `<addon>.pokemon.cry.<species>`. Cobblemon Bedrock's own cry for these species is silent. |

From then on the species is a normal Cobblemon Bedrock species that uses your
entity everywhere: your spawns, `give` and `spawn`, capture, PC and party,
battles and raids, evolutions into and out of it, the Pokédex, shiny, and
anything in Cobblemon Bedrock that picks species on its own (legendary spawns,
trainer teams). Its data — types, stats, abilities, moves, evolutions — is
Cobblemon's.

- Only one add-on can implement a species. A second one gets an error.
- If Cobblemon Bedrock has its own model for the species, now or in a later
  version, **Cobblemon Bedrock's wins**: yours is ignored with a warning in the
  content log and your add-on keeps loading.
- Spawns can use it with no `form`. Sprites go without namespace:
  `"kartana||0"`; they're used for all its forms that bring no sprites of their own.
- Its forms work as with any species: `forms` in the same addition, with their
  own entity if they change the model. A retired form of a species with a model
  (like `growlithe` `hisuian`) comes back the same way: `forms` with an `entity`.
- Without your add-on, those Pokémon stay saved in the PC and party, but can't
  be sent out until it's installed again.
- The kit does it for you: a resolver for a species without a model whose
  variation has `aspects: []` becomes `<ns>:<species>` and an `implement` entry.

## Evolutions into your species

```js
evolutions: {
  pikachu: [{ variant: "item_interact", result: "myaddon:voltrix", requiredContext: "cobblemon:water_stone" }],
}
```

Adds evolutions to species that aren't yours. The result must be one of your
species. Cobblemon Bedrock's evolutions and other add-ons' aren't touched.

## Megas

Mega evolutions for your own species, or for Cobblemon Bedrock ones. The
mega is a **form** you register in the species' `forms` (or, for a
Cobblemon Bedrock species, in `additions`), usually with `battleOnly: true`:

- its types, base stats and abilities are used after mega evolving;
- its entity, `myaddon:species_<form>`, is the model shown.

Then say which stone triggers it and which items work as a Key Stone:

```js
registerAddon({
  addon: "myaddon",
  species: [/* …with a form { name: "mega", battleOnly: true, primaryType, baseStats, abilities } */],
  megas: [{ species: "myaddon:voltrix", form: "mega", stones: ["myaddon:voltrite"], ability: "drizzle" }],
  megaAccessories: ["myaddon:key_stone"],
});
```

| Field | Notes |
| --- | --- |
| `species` | One of your species, or a Cobblemon Bedrock one whose mega form you added with `additions`. |
| `form` | The id of the mega form. |
| `stones` | Item ids that trigger it, held by the Pokémon. They become holdable items. |
| `ability` | Ability while mega evolved. Defaults to the form's first ability. |
| `animation` | **API 4.** `{ durationMs, swapAtMs }`: this mega's own animation, overriding `megaAnimation`. See [Mega animation](#mega-animation). |

**Cobblemon Bedrock doesn't provide a Key Stone**, so `megaAccessories` must
list at least one of your items, with `minecraft:allow_off_hand`. The player
needs it **in the offhand**; then the battle shows the Mega button when the
Pokémon holding the stone is out.

Sprites for the mega form use its id like any other form:
`"myaddon:voltrix|mega|0"`.

### Mega evolution for dark Pokémon

**API 26.** `darkMegaAccessories` lists offhand items that mega evolve **only
[dark Pokémon](#dark-pokémon)**, and without a Mega Stone:

```js
registerAddon({
  addon: "myaddon",
  darkMegaAccessories: ["myaddon:dark_bracelet"],
});
```

- With one of them in the offhand, the Mega button shows for a dark Pokémon
  of any species with a registered mega (yours or another add-on's), **with or
  without** its stone.
- **Which form:** with its own stone, that stone's form; without one, the
  first mega registered for its species (Charizard: X).
- A Pokémon that isn't dark gets no Mega button with these items, even
  holding its stone. Your `megaAccessories` work as always, dark Pokémon
  included.
- One mega per battle, whichever item made it.
- The `mega_evolution` event says which item it was (`accessory`), and
  `pokemon.dark` tells you it's dark, so you can play a different animation
  with the same `durationMs` and `swapAtMs`. `battleGimmicks` counts these
  items in `canMegaEvolve`.

### Wild Pokémon already in their mega form

`spawn` with a mega `form` from your `megas` gives you a boss that is already
mega evolved:

```js
await cobblemon.spawn({
  pokemon: { species: "absol", form: "mega", level: 60, catchable: false },
  at,
});
```

From Cobblemon Bedrock 1.8.17, it battles with the types, base stats and
ability of that form, in wild battles and in raids. An `ability` in `spawn`
wins over the mega's. It doesn't need the stone or a Key Stone, and since
nothing changes during the battle, there is no animation and no
`mega_evolution` event. In a raid with `dynamax`, it keeps them too.

If players can catch it, they get it in that form; use `catchable: false`
(and `capture: false` in a raid) to avoid that.

### Mega animation

**API 4** (Cobblemon Bedrock 1.8.15 or later). By default, the model just
changes to the mega one. To play your own animation in battle (camera,
particles, sounds), declare how long it lasts and when the model should
change:

```js
registerAddon({
  // …
  megas: [{ species: "myaddon:voltrix", form: "mega", stones: ["myaddon:voltrite"] }],
  megaAnimation: { durationMs: 10700, swapAtMs: 6200 },
});

onCobblemonEvent("mega_evolution", (e) => {
  if (e.animationAddon !== "myaddon") return;
  if (e.phase === "start") playMyAnimation(e.viewers, e.location);
  else if (e.phase === "end" && e.interrupted) stopMyAnimation();
});
```

| Field | Notes |
| --- | --- |
| `durationMs` | How long the whole animation lasts: 1000 to 15000 ms. The battle waits this long. |
| `swapAtMs` | When the model changes to the mega one: 0 to `durationMs`. |
| `appliesTo` | Only in `megaAnimation`. `"own"` (default): your `megas`. `"all"`: also other add-ons' megas that bring no animation of their own. |

What happens when a Pokémon mega evolves:

1. Cobblemon Bedrock sends [`mega_evolution`](#events) with `phase: "start"`
   and stops moving the camera of everyone watching. The Pokémon still has
   its normal model. Play your animation now.
2. At `swapAtMs`, the model changes to the mega one: `phase: "swap"`, with
   the `entityId` and `location` of the new entity.
3. At `durationMs`, Cobblemon Bedrock sets its battle camera again and the
   turn goes on: `phase: "end"`.

Things to keep in mind:

- **The timing is fixed when you register, on purpose.** The battle never
  waits for a message from your add-on, so it can't get stuck if your script
  fails. In PvP, both players wait the same.
- **Cobblemon Bedrock plays nothing of its own** in between: no particles,
  no sound, no cry. That's up to your animation.
- **The camera.** For viewers with `battleCamera: true`, Cobblemon Bedrock
  sets its own camera again at `durationMs`, and `end` reaches you a tick
  later. Stop moving their camera a little before `durationMs` and **don't
  clear it**, or they'll see their normal view for a moment. Viewers with
  `battleCamera: false` use the basic camera: clear yours on them at `end`.
- **If the battle ends midway**, `end` comes with `interrupted: true` (and
  the model may not have changed): stop what you're doing.
- **Who animates which mega:** the add-on that registered the mega wins,
  first with that mega's `animation`, then with its `megaAnimation`. If it
  has none, the first add-on registered with `appliesTo: "all"`. Check
  `animationAddon` before playing.
- With no animation from anyone, the mega looks as before.

## Terastallization

**API 5** (Cobblemon Bedrock 1.8.16 or later). Cobblemon Bedrock keeps the
battle side of Terastallization: every Pokémon has a Tera type, and when it
terastallizes it changes type, gets the Tera STAB, Tera Blast changes, and
Ogerpon and Terapagos take their Tera forms. What it doesn't have is a Tera
Orb, particles or sounds: **the Tera button only shows up in battle if an
add-on registers the items that allow it.**

```js
registerAddon({
  // …
  teraAccessories: ["myaddon:tera_orb"],
  teraAnimation: { durationMs: 9200, swapAtMs: 4500 },
});

onCobblemonEvent("terastallization", (e) => {
  if (e.phase === "start" && e.animationAddon === "myaddon") playMyAnimation(e.viewers, e.location, e.teraType);
  else if (e.phase === "end" && e.interrupted) stopMyAnimation();
  else if (e.phase === "lost") playShatter(e.location, e.teraType);
});
```

| Field | Notes |
| --- | --- |
| `teraAccessories` | Item ids that let a player terastallize, held in the **offhand** (like a Key Stone). Required. |
| `teraAnimation` | Optional. `{ durationMs, swapAtMs }`, same rules as [Mega animation](#mega-animation): 1000 to 15000 ms, fixed when you register. If several add-ons bring one, the first registered wins. |

What happens when a Pokémon terastallizes:

1. `terastallization` with `phase: "start"`. With your `teraAnimation`, the
   camera of everyone watching is yours until `end`, as with megas.
2. At `swapAtMs`, Cobblemon Bedrock sets the crystal look on the Pokémon
   (see below): `phase: "swap"`.
3. At `durationMs` the turn goes on: `phase: "end"` (`interrupted: true` if
   the battle ended midway).
4. When it stops being terastallized, `phase: "lost"` with `reason`:
   `battle_end`, `fainted` or `recalled` (back to its Ball). The crystal look
   is already off, and **the entity may be removed right after** (a recalled
   Pokémon, a trainer's puppet): use `location` for a shatter effect. The
   battle doesn't wait and the camera isn't yours.

With no `teraAnimation` from anyone, Cobblemon Bedrock plays a short one of
its own (a close-up and the cry, about 2.5 s) and still sends the four
phases, with `animationAddon: null`.

### The crystal look

Every Cobblemon Bedrock Pokémon entity has two properties, synced to clients:

| Property | Type | Notes |
| --- | --- | --- |
| `cooblemon:tera_type` | int 0–19 | 0: not terastallized. 1–19: the Tera type, in the order of `TERA_TYPES` (exported by the library): `normal` is 1, `stellar` is 19. **Cobblemon Bedrock sets it** at `swap` and back to 0 on `lost`; don't write it yourself. |
| `cooblemon:tera_flash` | float 0–1 | A white flash over the crystal. **Yours**: write it from your animation with `entity.setProperty`. Cobblemon Bedrock only resets it to 0 on `lost`. |

With `cooblemon:tera_type` above 0, the Pokémon is drawn with a faceted
crystal texture that keeps its own colors (a little lighter and less
saturated), lightly tinted with its type's color (alpha 0.28 ± 0.06), and
glints slowly. The red tint of being recalled to a Poké Ball still wins over
it. A shiny Pokémon gets its own crystal, made from its shiny texture.

To draw your own crystal, ship a resource pack placed **above** Cobblemon
Bedrock's with a PNG at the same path: the crystal texture of each Pokémon is
its texture's path plus `_tera`, for example
`textures/pokemon/0025_pikachu/pikachu_tera.png` and
`textures/pokemon/0025_pikachu/pikachu_shiny_tera.png`. Keep the same size and
transparent pixels as the original.

### One gimmick per battle

Cobblemon Bedrock enforces it, per side and per battle: whoever used a mega,
Dynamax, Tera or a Z-Move can't use another one, and a mega Pokémon never
terastallizes. To know what a player can still do, ask
[`battleGimmicks(player)`](#queries) instead of keeping count.

The Tera type of a Pokémon is in every event summary as `teraType`, with
`terastallized` telling whether it's terastallized right now.

### Changing the Tera Type

**API 7.** For Tera Shards and the like: register the item in `partyItems`
with `consume: false` (and, with API 8, `count: 50`), and on `item_used` call
[`updatePokemon(player, uuid, { teraType })`](#actions). Take the shards only
once the promise resolves with the new `pokemon.teraType`. It's rejected for
Ogerpon and Terapagos (their Tera Type is fixed), when the Pokémon already has
that type, and in battle. An API 6 base ignores the field and returns the
Pokémon unchanged.

## Dynamax and Gigantamax

**API 6** (Cobblemon Bedrock 1.8.16 or later). Like Terastallization,
Cobblemon Bedrock keeps the battle side: HP that grows with the Dynamax
Level, three turns, Max Moves and the 33 G-Max moves with their effects, the
Gigantamax Factor, and the Pokémon growing and shrinking back. What it
doesn't have is a Dynamax Band, a Power Spot, clouds, sounds or G-Max
models: **the Dynamax button only shows up in battle if an add-on registers
the items that allow it.**

```js
registerAddon({
  // …
  dynamaxAccessories: ["myaddon:dynamax_band"],
  dynamaxSpots: { blocks: ["myaddon:power_spot"], radius: 8 },
  dynamaxAnimation: { durationMs: 6000, swapAtMs: 1500 },
  dynamaxHeight: 8, // every dynamaxed Pokémon about 8 blocks tall
  // Charizard's G-Max model: Cobblemon Bedrock already knows its G-Max move.
  additions: [{ target: "charizard", forms: [{ name: "gmax", entity: "myaddon:charizard_gmax", battleOnly: true }] }],
});

onCobblemonEvent("dynamax", (e) => {
  if (e.phase === "swap") attachClouds(e.entityId, e.height);
  else if (e.phase === "lost") removeClouds(e.location);
});
```

| Field | Notes |
| --- | --- |
| `dynamaxAccessories` | Item ids that let a player dynamax, held in the **offhand** (a Dynamax Band). Required. |
| `dynamaxSpots` | Optional. `{ blocks, radius? }`: your blocks a player must be near (`radius` 1 to 12 blocks from the center of the battle, default 8). If any add-on registers spots, they're required; if none does, players can dynamax anywhere. |
| `dynamaxAnimation` | Optional. `{ durationMs, swapAtMs }`, same rules as [Mega animation](#mega-animation). If several add-ons bring one, the first registered wins. |
| `gigantamax` | Optional. More Gigantamax Pokémon: `[{ species, form, move, moveType? }]`. See below. |
| `dynamaxHeight` | Optional, **API 10**. How tall, in blocks (2 to 30), every dynamaxed Pokémon stands. See [Dynamax size](#dynamax-size). If several add-ons set one, the first registered wins. |

What happens when a Pokémon dynamaxes:

1. `dynamax` with `phase: "start"`. With your `dynamaxAnimation`, the
   camera of everyone watching is yours until `end`, as with megas.
2. At `swapAtMs`, `phase: "swap"`: the Pokémon starts to grow. Cobblemon
   Bedrock does that, in about 2 s, whatever your animation lasts. A
   Gigantamax one has already changed to its G-Max model, so `entityId` is
   the new entity: put your clouds on it here.
3. At `durationMs` the turn goes on: `phase: "end"` (`interrupted: true` if
   the battle ended midway).
4. When it stops being dynamaxed, `phase: "lost"` with `reason`:
   `turns_over` (after three turns; it shrinks back now, in about 2 s),
   `battle_end`, `fainted` or `recalled`. **The entity may be removed right
   after**: use `location`. The battle doesn't wait and the camera isn't
   yours.

With no `dynamaxAnimation` from anyone, Cobblemon Bedrock plays a short one
of its own (the growth, a close-up and the cry, about 3 s) and still sends
the four phases, with `animationAddon: null`.

**API 21.** In a raid, every phase comes with `raidId` (`null` outside
raids), so you can tell the other players who dynamaxed. An AI ally that
dynamaxes sends it too, with `ally: { name }` instead of `player`.

While it grows, a dynamaxed Pokémon steps back so it doesn't overlap the
other one, and the camera pulls back. When its Dynamax ends, it comes forward
again. This is in singles; in doubles each Pokémon keeps its spot.

### Dynamax size

Without `dynamaxHeight`, every Pokémon grows ×3.5, so small Pokémon stay
small (a Charmander is under 3 blocks tall, a Charizard about 9). With
`dynamaxHeight`, they all end up about that tall, as in the games:

- **The size:** each Pokémon grows by (`dynamaxHeight` ÷ its normal height),
  and at least ×2, so the biggest ones grow too. Its normal height is its
  hitbox height times its scale.
- **How exact it is:** the size comes from a table of steps, so the result
  is within about 6% of the height you ask for. Nothing grows more than ×48:
  the very smallest Pokémon stay a little under the height.
- **Where it applies:** it covers the growth at `swap`, the shrinking after
  `lost` and a raid boss.
- **The `height` field:** the `dynamax` event comes with `height`, how tall
  this one stands once grown. Put your clouds and camera there.

This applies to Cobblemon Bedrock's own entities and to the ones you make
from the kit's templates (they carry the `cooblemon:dmax_table` property and
the size table). Rebuild your entities from the current kit to get it. An
entity written by hand, such as a G-Max model, is scaled with the events it
already has, if any:
`cooblemon:dynamax_grow_1` to `8` for the growth, `cooblemon:start_dynamax`
for the final size and `cooblemon:end_dynamax` to go back.

### Gigantamax models

Cobblemon Bedrock knows the 33 Gigantamax Pokémon of the games and their
G-Max moves. To give one of them its model, add a form named `gmax` with
[`additions`](#additions-to-cobblemon-bedrock-species) (`gmax_rapid` for
Rapid Strike Urshifu), with its entity. Without a model, a Gigantamax
Pokémon still uses its G-Max move, and just grows.

To make **another** species Gigantamax, or to change the G-Max move of one,
use `gigantamax`:

| Field | Notes |
| --- | --- |
| `species` | One of your species, or a Cobblemon Bedrock one whose form you added with `additions`. |
| `form` | The form with the G-Max model. |
| `move` | One of Cobblemon Bedrock's G-Max moves (`gmaxvoltcrash`, `gmaxwildfire`…). Its effect comes with it. |
| `moveType` | Moves of this type become the G-Max move. Defaults to the type it has in the games. |

### Dynamax Level and the Gigantamax Factor

Every Pokémon keeps a Dynamax Level (0 to 10; at 0 its HP is ×1.5 when it
dynamaxes, at 10 ×2) and, if its species has a Gigantamax form, whether it
has the Gigantamax Factor. Without the Factor it only dynamaxes. Both are in
every event summary (`dynamaxLevel`, `gigantamaxFactor`, and `dynamaxed`
while it's dynamaxed), and you change them with
[`updatePokemon`](#actions): that's how a Dynamax Candy or a Max Soup of
yours works, with [`partyItems`](#items-used-on-a-pokémon). Cobblemon Bedrock
shows them in the party screen once an add-on registers Dynamax.

**API 31.** `spawn` and `give` take them too, as
[Pokémon fields](#the-pokémon-spawn-and-give): a Pokémon can arrive with them
already, in the party, the PC or the wild (a wild one keeps them when
caught). On the boss of a raid with `dynamax`, `dynamaxLevel` raises its HP
the way a Dynamax does: ×1.5 at level 0 up to ×2 at level 10, on top of the
tier's HP and `hpMultiplier`. Without `dynamaxLevel` the boss's HP is as
before, so a raid that already used `hpMultiplier` for this can drop it.

### Dynamax raids

**API 8.** `startRaid` turns a wild Pokémon you spawned into the boss of a
Dynamax raid for 1 to 4 players. It works like Cobblemon Bedrock's raid dens:
one boss and one HP bar, and each player fights it in their own battle, at the
same time. What one player does, the others see on the boss's HP. Each player
has one Pokémon and one life: if it faints, that player is out. The raid is
won when the boss's HP reaches 0, and lost when every player is out.

```js
const { entityId } = await cobblemon.spawn({ pokemon: { species: "charizard", level: 50, tag: "my_raid" }, nearPlayer: host });
const { raidId } = await cobblemon.startRaid({
  entity: entityId,
  players: [host, ...friends], // 1–4, within 32 blocks of the boss
  raidTier: 4,                 // HP ×12
  shields: { count: 4, atHpPercent: 50 },
});
```

- **The boss** gets six perfect IVs, a 20% chance of its hidden Ability, and
  its HP multiplied by the star level: ×5, ×5, ×8, ×12 and ×20 for tiers 1
  to 5 (the Raid Dens mod's values). With `dynamax` (the default) it is
  dynamaxed from the first turn to the last, with no turn limit, and uses Max
  Moves. Its HP is not raised again for the Dynamax: the tier already did
  that. It dynamaxes but doesn't Gigantamax: the Gigantamax model is a
  different entity, and the boss is one entity shared by every battle.
- **Players** may dynamax their own Pokémon in a raid without a Power Spot,
  as long as an add-on registered Dynamax (see [Dynamax and
  Gigantamax](#dynamax-and-gigantamax)). Their Pokémon follows the usual
  three turns.
- **Shields** (optional) go up once, when the boss drops below
  `atHpPercent` of its HP (default 50). While any are left, its Defense and
  Sp. Def are ×1.5 (the Raid Dens mod's shield). Each hit breaks one, and a
  Max Move breaks two. The battle log shows when they go up, crack and break,
  and `raid_shield` (API 14) tells your add-on, to draw them. By default a
  strong hit can still defeat the boss with shields up; see `damageTaken` and
  `guard` below to stop that.
- **The catch phase** (`capture`, default on): when the boss falls, every
  player still there is asked whether to catch it, with the Poké Ball they
  hold in their main hand. If they aren't holding one, Cobblemon Bedrock
  waits up to two minutes for them to pick one. One try, at `catchRate`
  (default 1, always caught). What they get is a normal Pokémon of the
  boss's species, form, level and moves, plus everything you set with
  `spawn` (`tag`, IVs…). `captured` comes with `source: "raid"`.
- **Loot**: none by default, so you give your own rewards from `raid_end`.
  `loot: true` also gives the raid den loot for the tier.
- **Where everyone stands:** the boss stays exactly where you spawned it,
  and each player's Pokémon stands in front of it, spread around it. The
  distance between them counts the boss's Dynamax size, so they don't
  overlap. A player's Pokémon that dynamaxes steps back, and comes forward
  again when its Dynamax ends. `stationDistance` (API 11, 2 to 32 blocks)
  sets the least distance, for an arena of your own.
- **The boss entity is removed** when the raid ends, won or lost. If no
  player's battle could start, `startRaid` rejects and the Pokémon is left
  where it was.
- **A boss spawned with `raid`** (below) works in `startRaid` too: the options
  of the call replace the ones of its `raid`.

**Each player's Pokémon (API 20).** Without anything else, each player takes
the usual Pokémon: the one they have out, then the one selected in the party
panel, then the first able to battle. To let them choose, give `startRaid` a
`{ player, pokemon }` instead of the player, with the `uuid` of a Pokémon in
their party as `party(player)` gives it. Both kinds can be mixed in `players`.
If that Pokémon has fainted, can't battle or isn't in their party, **the
player doesn't join**: they go to `notStarted`, with the reason in `reasons`
(by player id). Another Pokémon is never used in its place.

```js
const { notStarted, reasons } = await cobblemon.startRaid({
  entity: bossId, raidTier: 4,
  players: [{ player: host, pokemon: chosenUuid }, friend],
});
```

For a raid opened with the Equipo Ball, set the choice beforehand with
`setRaidPokemon(player, uuid)`. It holds for that player's next raid of your
add-on, however it opens (a `startRaid` that gives their `pokemon` wins over
it), and is used up by it; `null` clears it, and it's forgotten when they
leave the world. If the Pokémon can't battle by the time the raid opens, that
player is told in chat and stays out; if it's the one who threw the ball, the
raid doesn't open and the boss stays where it was.

**Starting it with the Equipo Ball (API 9).** Instead of calling
`startRaid`, give `spawn` a `raid` with the same options. The boss then waits
in the world, and the raid opens when a player throws their Equipo Ball at it,
just as they would start a wild battle. That player and the other players
within 32 blocks who can battle join, up to 4, closest first. Any other way of
starting a battle with it (`spawn`'s `battle`, `startBattle`) opens the raid
too. Until then no Poké Ball can catch it.

```js
await cobblemon.spawn({
  pokemon: { species: "charizard", level: 50, tag: "my_raid" },
  at: { dimension: "minecraft:overworld", x: 120, y: 64, z: -40 },
  raid: { raidTier: 4, shields: { count: 4 }, animation: false },
});
```

**A boss that looks dynamaxed before the battle**: pass `animation: false`
(in `raid` or in `startRaid`) and the Dynamax animation isn't played when
the battle starts. With `animation: false` in `spawn`'s `raid` (API 10),
Cobblemon Bedrock makes the boss giant itself as soon as it spawns, at the
size it will have in battle. Don't scale it from your add-on, or you would
undo that size.

Each player's `battle_start` and `battle_end` come with `kind: "raid"`,
`raidTier`, `raidId` and `bossTag`. `battle_end` is that player's own battle;
`raid_end` is the outcome for everyone, sent once, after the catch phase:

```js
onCobblemonEvent("raid_end", (e) => {
  if (e.bossTag !== "my_raid" || e.result !== "won") return;
  for (const p of e.players) if (p.result === "won") giveReward(p.player.id);
});
```

**The shields (API 14,** Cobblemon Bedrock 1.8.17 or later**).** `raid_shield` is
sent when the hit lands, once per change for the whole raid, however many
players there are:

```js
onCobblemonEvent("raid_shield", (e) => {
  if (e.bossTag !== "my_raid") return;
  if (e.phase === "up") showShield(e.entityId, e.count);
  else if (e.phase === "hit") crackShield(e.entityId, e.remaining);
  else breakShield(e.entityId, e.reason); // "broken" or "fainted"
});
```

- The hit that makes them appear only sends `up`: it doesn't break any.
- A multi-hit move counts as one hit, so it sends one event.
- `down` is always the last one. The hit that takes the last shield sends
  only `down`, with `reason: "broken"`. If the boss faints with shields left,
  it's `down` with `reason: "fainted"`.
- If every player faints or leaves, nothing is sent: remove your effect when
  the boss entity goes away, or on `raid_end`.

**Shields that protect the boss (API 15,** Cobblemon Bedrock 1.8.17 or
later**).** Two options in `shields`, for `startRaid` and for `spawn`'s `raid`:

| Option | Value | What it does |
| --- | --- | --- |
| `damageTaken` | 0–1, default 1 | How much of the damage the boss takes while any shield is left. It applies to the final damage, on top of the ×1.5, and to every source: hits, poison, weather… A hit counts for at most the HP the boss has left: at 500 HP, `0.1` takes 50 at most. Unless it's 0, at least 1 HP is lost. |
| `guard` | boolean, default `false` | The boss can't faint until its shields are broken. |

```js
shields: { count: 2, atHpPercent: 50, damageTaken: 0.1, guard: true }
```

With `guard: true`:

- The hit that crosses `atHpPercent` leaves the boss exactly there (rounded
  down to a whole HP), however strong it was, so the shields always appear.
- While any shield is left, nothing takes the boss below 1 HP: not hits,
  poison, burns, weather, recoil, Leech Seed, Perish Song or Destiny Bond.
- Every hit still breaks its shield, even if it takes 0 HP. The hit that
  breaks the last one is protected too; the next one does full damage.
- It's checked on the HP all players share, so two hits at once can't get
  past it.

`damage` in `raid_end` counts only the HP that was really taken. `raid_shield`
doesn't change; with `guard`, `down` is always `broken`.

**Tera raids (API 16,** Cobblemon Bedrock 1.8.17 or later**).** New options
for `startRaid` and `spawn`'s `raid`, all optional:

| Option | Value | What it does |
| --- | --- | --- |
| `terastallized` | boolean, default `false` | The boss fights terastallized from the first turn: its defensive type, STAB and Stellar rules are the Tera ones. Needs `dynamax: false`. Its Tera Type is the one you give in `pokemon.teraType` (see [Wild Pokémon options](#wild-pokémon-options)), or its species' default. It shows the crystal (`cooblemon:tera_type`) while it waits and in battle, with no animation. If it's caught, it keeps that Tera Type. |
| `timeLimit` | 10–3600 seconds | Time to win it. It counts only while someone is battling (not in the catch phase). At 0 every battle ends as a loss and `raid_end` comes with `result: "timeout"`. |
| `faintPenalty` | 0–600 seconds, or `"level"` | Needs `timeLimit`. Taken off the time each time one of a player's Pokémon faints. `"level"` takes that Pokémon's level, in seconds. |
| `raidTier` 6 and 7 | | HP ×25 and ×30. With `loot`, the den loot of those tiers; the caught Pokémon gets at least 5 and 6 perfect IVs. The level still comes from `spawn`. |
| `shields.damageTakenTerastallized` | 0–1 | Like `damageTaken`, for a player whose Pokémon is terastallized. Default: `damageTaken`. |

```js
const { entityId } = await cobblemon.spawn({
  pokemon: { species: "charizard", level: 90, teraType: "dragon", catchable: false, scale: 3 },
  at: arena,
});
const { raidId } = await cobblemon.startRaid({
  entity: entityId,
  players,
  raidTier: 6,
  dynamax: false,
  terastallized: true,
  timeLimit: 300,
  faintPenalty: "level",
  shields: { count: 3, damageTaken: 0.2, damageTakenTerastallized: 0.6, guard: true },
});
```

The time shows in each player's battle log ("Time left: 4:30") every
10 seconds and after each penalty. `raid_timer` tells your add-on at the same
moments:

```js
onCobblemonEvent("raid_timer", (e) => {
  // e.timeLeft in whole seconds; e.penalty and e.player only after a faint.
  updateClock(e.raidId, e.timeLeft);
});
```

`battle_start` and `battle_end` carry the boss's `teraType` (or `null`), and
`boss` in `raid_end` and `raid_shield` carries `terastallized` and `teraType`.

**Ending a raid yourself (API 16).** `endRaid(raidId, { result })` ends one of
your raids now, for a rule of your own:

- `"won"`: as if the boss had fainted, catch phase included.
- `"lost"`: lost for everyone. Every battle still going ends as a loss, the
  boss is removed, and `raid_end` comes with `result: "failed"`.
- `"aborted"`: the same, but the battles end as cancelled and `raid_end` says
  `"aborted"`.

Players still battling when a raid is lost this way, or by time, get
`result: "lost"` in `raid_end`. It's rejected if the raid isn't yours or is
already over, including its catch phase.

**Coming back and cheering (API 17,** Cobblemon Bedrock 1.8.17 or later**).**
Two more options for `startRaid` and `spawn`'s `raid`:

| Option | Value | What it does |
| --- | --- | --- |
| `revive` | boolean, default `false` | A player's Pokémon that faints comes back with full HP instead of leaving the raid: after 5 seconds, 10 the second time, 15 the third, and so on. Meanwhile that player's battle waits: they don't pick a move and the boss doesn't attack them. It comes back like a Pokémon switching in: stat changes and terastallization are gone. The raid is then lost only by time, by `endRaid`, or when every player leaves. `faintPenalty` still applies. |
| `cheers` | boolean, default `false` | A **Cheer** button in the battle menu, where **Switch** is (you can't switch in a raid). Cheering uses up that player's turn and reaches every player in the raid: **Go all-out!** (Attack and Sp. Atk ×1.5 for 3 turns), **Hang tough!** (Defense and Sp. Def ×1.5 for 3 turns) or **Heal up!** (half of their max HP back and no status condition). Turns are counted in each player's own battle. A fainted Pokémon waiting to come back gets nothing. |
| `cheerCount` | 1–10, default 3 | Cheers per player. Needs `cheers`. |
| `dynamaxLimit` | 1–4 | **API 21.** How many participants can Dynamax in the whole raid, players and AI allies alike (in Sword and Shield, one). The first to Dynamax takes it. Once the limit is reached nobody else sees the Dynamax button, and the others' battle logs say who used it; a player who picked Dynamax in the same moment gets their move without it. Without it, each player can Dynamax once in their own battle. Players still need a Dynamax Band. |
| `turnLimit` | 1–50 | **API 22.** Turns for each player, like the storm in Sword and Shield (10 there). Each player counts their own, because each one battles on their own screen and at their own pace. Every action is a turn: a move, an item, a cheer. Their battle log says how many are left at the start and from 3 down. A player who uses them up is out of the raid, like a faint (their Pokémon doesn't faint). When nobody is left battling and someone ran out of turns, the raid ends with `result: "timeout"`; if everyone fainted, `failed` as always. AI allies have no turns: they keep acting while someone battles. A `raid_turn` event comes after every turn. |
| `screenStyle` | `"default"`, `"dynamax"`, `"tera"` | **API 27.** Which look the [raid screen](#the-raid-screen) uses. Without it, `"tera"` for a raid with `terastallized: true`, `"dynamax"` for one with a dynamaxed boss, and the plain look otherwise. `"default"` forces the plain look. |
| `gimmicks` | list of `"mega"`, `"dynamax"`, `"tera"`, `"z"` | **API 31.** The battle mechanics players can use in this raid: `["dynamax"]`, `["tera"]`, or `[]` for none. The others don't show up on their battle screen, even with the accessory in the off-hand, and [`battleGimmicks`](#queries) answers `false` for them (`canMegaEvolve`, `canZMove`…). When the battle starts, the log says once what can be used ("In this raid you can only use Dynamax."). Without it, everything works as before. AI allies follow their own `dynamax`. |
| `sharedTurns` | boolean | **API 33.** Shared turns in speed order, with one boss action per turn and 15 seconds to choose, as in Sword and Shield. Only with `dynamax`. See [Shared turns](#shared-turns). |
| `maxMoveChance` | 0–1 | **API 33.** Chance that the Dynamaxed boss uses a Max Move on its turn; otherwise one of its normal moves, with its effects. Default 1 (only Max Moves), or 1/3 with `sharedTurns`. See [Shared turns](#shared-turns). |
| `teraCharge` | 1–10 | **API 19.** Each player's Tera Orb starts empty and charges with this many damaging moves that hit the boss. Until then there's no Terastallize button; when it fills, their battle log says so. Players still need a Tera Orb and still terastallize once per battle (a Pokémon back with `revive` doesn't do it again). Without it, they can terastallize from the first turn. |

```js
await cobblemon.startRaid({
  entity: entityId, players, raidTier: 5, dynamax: false, terastallized: true,
  timeLimit: 450, faintPenalty: "level", revive: true, cheers: true,
});
onCobblemonEvent("raid_cheer", (e) => {
  // e.cheer: "attack", "defense" or "heal"; e.remaining: that player's cheers left.
  playCheerEffect(e.raidId, e.cheer);
});
// API 22: with turnLimit, one event per turn of each player.
onCobblemonEvent("raid_turn", (e) => {
  showStormBar(e.player.id, e.remaining);
});
```

#### AI allies

**API 18.** Up to 3 AI allies join the raid with `allies`, in `startRaid` or
in `spawn`'s `raid`. Each one takes a place in the group of 4: with 2 allies,
`startRaid` takes at most 2 players, and a raid opened by throwing a ball at
the boss brings at most 2.

| Field | Value | What it does |
| --- | --- | --- |
| `name` | text, 1–32 characters | Shown above the NPC and in the battle log. Not translated. |
| `skin` | trainer skin file name | As in an NPC's `skin`. Unknown: an error. Without it, always the same skin for the same name. |
| `pokemon` | same fields as `give` | Its only Pokémon. |
| `skill` | 0–1 | How well it picks moves, as in NPCs. Default: a regular trainer's. |
| `dynamax` | boolean | **API 21.** It Dynamaxes once, from its second turn (about 20 seconds in, so players get the first chance), if `dynamaxLimit` isn't used up. See below. |

- The API spawns its Pokémon in a free spot in front of the boss, like a
  player's, with the NPC standing behind it, and removes both when the raid
  ends. Nobody can talk to the NPC or battle it.
- Every 10 seconds, while someone is battling, it picks a damaging move with
  the trainer AI and the damage comes off the boss's common HP. Shields,
  `damageTaken` and `guard` apply as for a player, and its hits count for the
  shields (`raid_shield` with `player: null`).
- The boss hits back in the same exchange; the faster one goes first. The boss
  doesn't use Max Moves on allies.
- Every player sees one line per action in their battle log
  ("Ana: Flamethrower (−48 HP)"). There's no HP bar for allies.
- Allies don't use status moves and never terastallize.
- Players' cheers reach them too. With `revive` a fainted ally comes back after
  the same wait as a player; otherwise it's out. A faint costs `faintPenalty`
  (`raid_timer` with `ally: { name }` instead of `player`).
- `raid_end` lists them in `allies`, apart from `players`: `name`, `result`
  (`won`, `lost`, `fainted`) and `damage`.
- **Dynamax (API 21).** An ally with `dynamax: true` grows and its HP grows
  like a player's Pokémon's. Its next 3 actions are Max Moves: the move it
  picks, with its Max Move power, never missing, and taking 2 shields. No
  Gigantamax. Then it shrinks back (also when it faints or the raid ends).
  It counts for `dynamaxLimit`. The `dynamax` event comes with `ally: { name }`
  and `player: null`: `start` and `end` together (no animation), and `lost`
  when it shrinks.

```js
await cobblemon.startRaid({
  entity: entityId, players: [player], raidTier: 6, dynamax: false,
  terastallized: true, revive: true,
  allies: [
    { name: "Ana", skin: "ace_trainer_abel_04a5", pokemon: { species: "garchomp", level: 70 } },
    { name: "Leo", pokemon: { species: "gardevoir", level: 70 }, skill: 0.8 },
  ],
});
```

#### Shared turns

**API 33.** In Sword and Shield, a Max Raid is one battle: everybody picks a
move, then everyone acts in speed order, and the boss acts once per turn.
`sharedTurns: true` (with `dynamax`) plays a raid that way:

- Each turn every player picks. When the last one has picked, the players'
  Pokémon, the AI allies and the boss act one after another, fastest first.
  Move priority counts (Quick Attack, Max Guard).
- The boss acts **once per turn**, against one player or AI ally picked at
  random. The player it targets sees it in their battle; the others read
  "Boss used Move on Ana's Pokémon!" in their log. If its target fainted
  before its turn, it picks another one.
- Each player has **15 seconds** to choose. Whoever doesn't is told so and
  gets a random usable move. If they still don't answer 5 seconds later
  (they had the bag open, say), they lose that turn.
- A cheer or an item uses up the player's turn; it takes effect right away.
- Dynamax, Mega Evolution and the other transformations happen at the start
  of the turn, before any move.
- AI allies act in the speed order too, and the boss no longer answers each
  of their attacks.
- `turnLimit` counts shared turns for everyone, like the 10 turns of the
  storm. A player whose Pokémon is waiting to come back (`revive`) still
  spends them. `raid_turn` comes once per player after each shared turn.
- Players who are waiting see "Waiting for the other players…".

`maxMoveChance` (0–1) is the chance that the Dynamaxed boss uses a Max Move
on its turn; otherwise it uses one of its normal moves, with all its effects
(burns, stat drops…). By default it's 1 (Max Moves only, as before), or 1/3
with `sharedTurns`. It also works without `sharedTurns`.

```js
await cobblemon.startRaid({
  entity, players, raidTier: 5, dynamax: true, sharedTurns: true,
  turnLimit: 10, maxMoveChance: 0.3,
});
```

**Limits.** Each player still battles their own copy of the boss, sharing
its HP and shields. A stat change or status condition the boss gets (or
gives itself) stays in the battle where it happened.

#### Rental Pokémon

**API 32.** For raids where players don't use their own team (a Dynamax
Adventure, say), create a rental Pokémon and send the player in with it. A
rental belongs to nobody: it isn't in the party or the PC, isn't saved on the
player and isn't registered in the Pokédex. It stays tied to that player until
you call `releaseRental`, the player leaves, or the world closes. Up to 16 at
once per player and add-on.

```js
const { rental } = await cobblemon.createRental(player, { species: "charmeleon", level: 65 });
// Show rental.types, rental.ability, rental.moves and rental.stats in your picker.
await cobblemon.startRaid({ entity, players: [{ player, rental: rental.id }], turnLimit: 10 });
// After the battle: it keeps the HP, PP and status it ended with.
const { rental: now } = await cobblemon.rentalDetails(rental.id);
await cobblemon.updateRental(rental.id, { heal: Math.floor(now.hp.max / 2), heldItem: "cobblemon:leftovers" });
await cobblemon.releaseRental(rental.id);
```

- `createRental(player, pokemon)` takes the same Pokémon fields as `give`,
  except `ball`. It returns `{ rental }`, which is everything
  [`pokemonDetails`](#pokémon-details-and-moves) gives, plus `id` (also its
  `uuid`) and `types`, with `place: { kind: "rental" }`.
- In `startRaid`, `players: [{ player, rental: id }]` sends that player in
  with the rental instead of their party. Their party isn't touched: no HP,
  experience, friendship or Pokédex change. If they had a Pokémon out, it's
  put back in its ball when the battle starts. `rental` can't go with
  `pokemon`. Players with and without a rental can be mixed.
- If the rental doesn't exist, belongs to another player, is battling or has
  fainted, `startRaid` is rejected: it's your add-on's mistake, not the
  player's, so the player doesn't go to `notStarted`.
- The rental gains no experience and never levels up or evolves. It can
  Dynamax if the player has a Dynamax Band and the raid allows it
  (`dynamaxLimit`, `gimmicks`), like a Pokémon of their own.
- When the battle ends it keeps its HP, PP and status for the next one. One
  that ended fainted comes back with 1 HP; give it more with `updateRental`.
  Capturing the boss still works as usual, and the caught Pokémon goes to the
  player's real party or PC.
- `updateRental(id, changes)`, not while it battles: `hp` (sets it), `heal`
  (adds HP, or `"full"`), `cure: true` (clears its status), `heldItem` (an
  item id, or `null` to take it away) and `pp` (`"full"`, or one number per
  move in order). It returns the updated `{ rental }`.
- `rentalDetails(id)` returns `{ rental }` as it is now, in battle too.
  `releaseRental(id)` forgets it; rejected while it battles. A released
  rental, or one whose player left, makes every call fail with a clear
  reason.
- The raid events say which rental each player battles with: `rental` (its
  id, or `null` with their own party) in each entry of `raid_end.players`, in
  `raid_turn` and `raid_cheer`, and in `raid_timer` next to `player` after a
  faint.

#### The raid screen

Cobblemon Bedrock 1.8.17 or later. Every raid started with `startRaid` (or
opened with the Equipo Ball) uses its own layout of the battle screen, in the
style of Pokémon Scarlet and Violet. Nothing is needed from your add-on:

- **Top centre:** the boss's name, level and shared HP bar with its
  percentage, the shield frame and pips, and the clock (`timeLimit`) or the
  player's turns (`turnLimit`) with their bar.
- **Bottom right:** Fight, Cheer and Run in a column, then the moves, the
  cheers and the gimmick buttons. The Tera button stays greyed out with the
  orb's charge (`2/3`) until the Tera Orb is charged (`teraCharge`).
- **Bottom left:** the player's own Pokémon.
- **Top left:** up to three teammates (other players first, then AI allies),
  with their HP. A teammate who fainted or is waiting to come back is
  greyed out. A bubble beside each one shows the move it just used, for 3
  seconds. AI allies' messages go there, not to the centre.
- **Bottom centre,** while nobody is choosing: the latest battle message
  (the move used, its effectiveness, what the boss did).
- **Left:** a card with the Pokémon and its Ability name when an Ability
  activates, for about 2.5 seconds.
- **Centre,** while the player's Pokémon waits to come back (`revive`): the
  seconds left, with everything else hidden except the boss bar and the clock.

Players who chose the simple menus in their settings keep the form-based
battle menu, without this screen.

**Reskinning it.** The raid parts of the screen are drawn from fixed texture
paths under `textures/ui/battle/raid/`. These paths are a contract: they
won't be renamed or removed in later versions. To give the screen your own
look, ship a resource pack placed **above** Cobblemon Bedrock's with PNGs at
the same paths. A file you don't ship keeps Cobblemon Bedrock's. Draw each one at the size in
the table: the screen stretches every texture to its box, so another size
looks blurred or squashed. Keep transparent pixels where the table says.

| Path (`textures/ui/battle/raid/…`) | Size | Drawn at | What it is |
| --- | --- | --- | --- |
| `raid_boss_frame.png` | 102×12 | 160×12 | The boss HP bar's frame, drawn under the fill. |
| `raid_boss_fill_1.png` … `raid_boss_fill_100.png` | 102×12 | 160×12 | The fill at 1% to 100% of the boss's HP. Pixels past that share must be transparent. At 0 nothing is drawn. |
| `raid_shield_frame.png` | 166×18 | 166×18 | The border around the HP bar while shields are up. Transparent inside, so the bar shows through. |
| `raid_shields_R_C.png` | 80×8 | 80×8 | The shield pips, `R` left of `C` (1 ≤ `R` ≤ `C` ≤ 8). For example `raid_shields_3_4.png`: three left of four. Hidden when none are left. |
| `raid_timer_frame.png` | 102×12 | 126×6 | The clock or turns bar's frame. |
| `raid_timer_fill_1.png` … `raid_timer_fill_100.png` | 102×12 | 126×6 | The fill at 1% to 100% of the time or turns left, as for the HP bar. |
| `raid_clock.png` | 7×7 | 8×8 | The icon beside the bar with `timeLimit`. |
| `raid_turns.png` | 7×7 | 8×8 | The icon beside the bar with `turnLimit`. |

**One look per raid type.** API 27. The same set of files is also under
`textures/ui/battle/raid/dynamax/` and `textures/ui/battle/raid/tera/`, with
the same names and sizes. A raid uses the folder of its `screenStyle`: by
default `tera/` for tera raids, `dynamax/` for raids with a dynamaxed boss,
and `raid/` itself otherwise (Cobblemon Bedrock's own dens). Out of the box
the three folders hold the same pictures, so nothing changes until a pack
redraws one. A pack can ship only some files of a folder; the others keep
Cobblemon Bedrock's. Pass `screenStyle` only to pick a look other than the
default for that raid. Semi-transparent pixels are drawn as they are, so a
shield frame can be mostly transparent or let the bar show through tinted.

The rest of the screen (buttons, move tiles, the player's HP box, the
teammate list) uses the general battle textures, which are not part of this
contract and may change.

The cheer buttons use the cheer items' icons, `textures/items/cheer_attack`,
`textures/items/cheer_defense` and `textures/items/cheer_heal`, so a pack
that redraws those items redraws the buttons too.

## Dark Pokémon

**API 23,** Cobblemon Bedrock 1.8.17 or later. A dark Pokémon looks like a
normal one with magenta eyes. Cobblemon Bedrock keeps the mark and draws the
eyes and, from API 24, makes them [appear naturally](#natural-dark-pokémon)
and harder to catch and befriend; the rest (an aura, rewards) is up to your
add-on.

- **Making one:** `dark: true` in the Pokémon of [`spawn` or
  `give`](#the-pokémon-spawn-and-give), or in
  [`updatePokemon`](#actions) for one the player already has (`dark: false`
  takes it away).
- **It stays dark** when caught, in the PC, when traded, and when it evolves.
- **Knowing it:** `dark` is in every Pokémon summary (`party`, and the
  `pokemon` of every event: `captured`, `battle_start`…) and in every wild
  Pokémon (`nearby`, `wild_spawned`).
- **The entity property `cooblemon:dark`** (bool, synced to clients) is set on
  the wild Pokémon and on a player's Pokémon while it's out of its Ball. Read
  it with `entity.getProperty("cooblemon:dark")` to draw your own effects
  (an aura, for example). It's Cobblemon Bedrock's: don't write it yourself.

**The eyes.** They're baked from each species' eye mask, the same one the
red eyes of alphas use, so a species without eye pixels keeps its normal
look. Its shiny and its forms get theirs too. With Vibrant Visuals the eyes
glow. Where the model has eye locators, magenta particles come out of the
eyes, like the red ones of alphas. A Pokémon that is both an alpha and dark
shows the magenta eyes. A terastallized one shows the Tera crystal.

To draw your own eyes, ship a resource pack placed **above** Cobblemon
Bedrock's with a PNG at the same path: each dark texture is its texture's path
plus `_dark`, for example `textures/pokemon/0037_vulpix/vulpix_dark.png` and
`textures/pokemon/0037_vulpix/vulpix_shiny_dark.png`. Its glow is
`…_dark_mers.png` (emission in the green channel). Keep the same size and
transparent pixels as the original.

### Natural dark Pokémon

**API 24.** Register `darkPokemon` and Cobblemon Bedrock's spawners make dark
Pokémon on their own:

```js
registerAddon({
  addon: "myaddon",
  darkPokemon: { chance: 2048, perfectIvs: 2, exclude: ["legendary", "mythical", "ultra_beast"] },
});
```

| Field | Default | Meaning |
| --- | --- | --- |
| `chance` | `2048` | 1 in N for each wild Pokémon, 1–1,000,000. |
| `perfectIvs` | `2` | IVs that come out at 31, 0–6. The same stats every time you look at it (scanner, battle, capture). |
| `exclude` | `["legendary", "mythical", "ultra_beast"]` | Groups that are never dark: `legendary`, `mythical`, `ultra_beast`, `paradox`. `[]` allows all. |
| `catchRateMultiplier` | `0.5` | Multiplies the catch rate, above 0 and up to 1. |
| `disobeyChance` | `0.25` | **API 25.** Chance, 0–1, that it uses another move in battle. |

`darkPokemon: {}` uses every default. If several add-ons register it, the
first one wins. Without it, no spawner makes dark Pokémon; `dark: true` in
`spawn` and `give` works either way.

- **Where it rolls:** once for each Pokémon placed by the world spawner
  (herds included), by fishing and by a Poké Snack. Pokémon from `spawn` are
  never rolled: your `dark` decides.
- **It keeps the rest:** its herd, `entryId`, alpha and shiny are rolled as
  usual, and `wild_spawned` already carries `pokemon.dark`.
- **The rules, for any dark Pokémon** (natural or from `spawn`/`give`):
  - catching it uses `catchRateMultiplier` (0.5 without any add-on registered);
  - its friendship never rises: not by level, walking, berries, Soothe Bell
    or a Friend Ball, nor the starting friendship of a bait. It can still drop;
  - **API 25:** in battle, with `disobeyChance` (0.25 without any add-on
    registered) it uses another move instead of the chosen one, at random
    among its other moves with PP that it could use. The log says
    «Vulpix won't obey and uses Tackle!» and the `dark_disobey` event comes
    with `chosenMove` and `usedMove`. Only players' Pokémon disobey (also in
    PvP and raids), never a trainer's or a wild one. It obeys when it has no
    other usable move, and when the move is already bound (Encore, the second
    turn of a charging move, a Choice item) or is a Z-Move. Switching, items
    and running aren't affected.

## Z-Moves

**API 12** (Cobblemon Bedrock 1.8.16 or later). Cobblemon Bedrock keeps the
battle side of Z-Moves: Z power worked out from the move's power, the
18 type Z-Moves, status Z-Moves (a stat boost), the 17 exclusive ones with
their effects (Guardian of Alola takes ¾ of the target's HP, Extreme Evoboost
raises every stat…), and one Z-Move per side per battle. What it doesn't have
is a Z-Ring, crystals or effects: **the Z button only shows up in battle if an
add-on registers a Z-Ring, and a Pokémon needs one of your crystals held.**

```js
registerAddon({
  // …
  zMoveAccessories: ["myaddon:z_ring"],
  zCrystals: [
    { item: "myaddon:firium_z", type: "fire" },
    { item: "myaddon:waterium_z", type: "water" },
  ],
  zSignatures: [
    { item: "myaddon:pikanium_z", zMove: "catastropika" },
    { item: "myaddon:aloraichium_z", zMove: "stokedsparksurfer" },
  ],
  zMoveAnimation: { durationMs: 4000, chargeAtMs: 1500 },
});

onCobblemonEvent("zmove", (e) => {
  if (e.phase === "charge") showEmblem(e.entityId, e.type);
});
```

| Field | Notes |
| --- | --- |
| `zMoveAccessories` | Item ids that let a player use Z-Moves, held in the **offhand** (a Z-Ring). Required. |
| `zCrystals` | `[{ item, type }]`: type crystals. Held by a Pokémon, its damaging moves of that type become the type's Z-Move (`fire` → Inferno Overdrive), and its status moves of that type their Z version. |
| `zSignatures` | `[{ item, zMove, species?, fromMove?, form? }]`: your item for one of the exclusive Z-Moves Cobblemon Bedrock knows (`catastropika`, `10000000voltthunderbolt`, `stokedsparksurfer`, `sinisterarrowraid`, `extremeevoboost`, `maliciousmoonsault`, `oceanicoperetta`, `soulstealing7starstrike`, `pulverizingpancake`, `genesissupernova`, `guardianofalola`, `letsnuggleforever`, `clangoroussoulblaze`, `splinteredstormshards`, `searingsunrazesmash`, `menacingmoonrazemaelstrom`, `lightthatburnsthesky`). Species, the move it upgrades and the form are the games' unless you set them (`form: ""` for any form). |
| `zMoveAnimation` | Optional. `{ durationMs, chargeAtMs? }`, 1000 to 15000 ms. If several add-ons bring one, the first registered wins. |

Crystals are held items: give them to a Pokémon like any other held item.

What happens when a Pokémon uses a Z-Move:

1. With the Z button on, the battle menu shows each upgraded move as its
   Z-Move (name, type and category); the moves the crystal doesn't upgrade
   are greyed out. A status Z-Move keeps its own name.
2. `zmove` with `phase: "start"`. With your `zMoveAnimation`, the camera of
   everyone watching is yours until `end`, as with megas.
3. At `chargeAtMs`, `phase: "charge"`: show your emblem or burst here.
4. At `durationMs`, `phase: "end"` (`interrupted: true` if the battle ended
   midway). The Z-Move is announced and used right after.

With no `zMoveAnimation` from anyone, Cobblemon Bedrock plays a short scene
(a blue flash, about 1.7 s) and still sends the three phases, with
`animationAddon: null`.

The Z power is only spent when the move is actually used: if the Pokémon
can't move that turn, the player can try again.

## Items used on a Pokémon

Potions, vitamins, candies… Cobblemon Bedrock does the hard part, choosing
the Pokémon the same way as with its own items:

- looking at one of your Pokémon that's out: that one;
- anywhere else: the party selector, with those that can't use it greyed out;
- in battle, nothing (items in battle go through the Bag).

Then it spends one and sends you `item_used`; **you apply the effect** with
`updatePokemon`.

```js
const cobblemon = registerAddon({
  addon: "myaddon",
  partyItems: [{ id: "myaddon:super_soda", hurt: true }],
});

onCobblemonEvent("item_used", (e) => {
  if (e.item === "myaddon:super_soda") cobblemon.updatePokemon(e.player.id, e.pokemon.uuid, { heal: 50 });
});
```

| Field | Notes |
| --- | --- |
| `id` | One of your items. Nothing needs to be added to its JSON. |
| `consume` | Spend `count` when used. Default `true`. With `false` nothing is spent: remove it yourself if your effect applies. |
| `count` | **API 8.** How many it takes, from 1 to 2304, counted across the whole inventory. With fewer, the player is told how many are needed and you get no `item_used`. Default 1. |
| `species` | Only these species. |
| `fainted` | `true`: only fainted Pokémon (a revive). `false`: only those that aren't. |
| `hurt` | Only Pokémon missing HP (a potion). |

If the Pokémon you're looking at can't use it, nothing happens, as in
Cobblemon.

## Buttons in screens

Cobblemon Bedrock's screens can't be edited from another pack, so your
buttons go in a list. When at least one of them fits the Pokémon on screen,
the **party summary** and the **PC** (with a Pokémon picked) show an
**Add-ons** button. It closes the screen and opens a list with every add-on's
buttons for that Pokémon; picking one sends you `ui_button`. What it does is
up to you: your own form, an action, a message…

```js
const cobblemon = registerAddon({
  addon: "myaddon",
  buttons: [
    { id: "myaddon:rest", screen: "summary", label: "myaddon.button.rest", icon: "textures/myaddon/ui/rest" },
    { id: "myaddon:inspect", screen: ["summary", "pc"], label: "myaddon.button.inspect", species: ["eevee"] },
  ],
});

onCobblemonEvent("ui_button", (e) => {
  if (e.button === "myaddon:rest") cobblemon.updatePokemon(e.player.id, e.pokemon.uuid, { heal: "full" });
});
```

| Field | Notes |
| --- | --- |
| `id` | `myaddon:<name>`. It comes back in `ui_button`. |
| `screen` | `summary`, `pc`, or a list with both. |
| `label` | A key in your add-on's `.lang`. |
| `icon` | Optional. A texture path in your resource pack (or any loaded pack), without `.png`. |
| `species` | Only for these species. |

- `ui_button` reaches every add-on: check `e.addon` or your button ids.
- In the PC the Pokémon may be in a box (`place.kind` is `"pc"`), and
  `updatePokemon` only works on the party.
- Neither the texture nor the key can be checked from a script: a missing
  texture shows the game's pink square, and a missing key shows the key.
- Battle screens have no buttons: their turns are too delicate.
- Players who use the simple menus (the game's own forms) don't see the
  button.

## NPCs

Trainers, merchants, nurses or people who just talk. **Needs Cobblemon
Bedrock with API 2** (1.8.13 or later). An NPC is a Cobblemon Bedrock
trainer: battles, the shop, healing and the windows are the same as for its
own NPCs. Your add-on only provides the data.

```js
const cobblemon = registerAddon({
  addon: "myaddon",
  npcs: {
    "myaddon:surfer_kai": {
      name: "Kai",
      role: "trainer",
      skin: "ace_trainer_abel_04a5",
      team: [
        { species: "wingull", level: 18 },
        { species: "pikachu", level: 24, moves: ["thunderbolt", "quickattack"] },
      ],
      battle: { cooldown: 120, reward: 900 },
      dialogue: {
        greeting: ["myaddon.npc.kai.greeting"],
        options: ["battle", "close"],
        victory: ["myaddon.npc.kai.victory"],
      },
    },
  },
});
```

| Field | Notes |
| --- | --- |
| `name` | Plain text, up to 32 characters. It's a name, so it isn't translated. |
| `role` | `trainer` (default), `merchant`, `nurse` (heals the party) or `talker`. |
| `skin` | A Cobblemon Bedrock trainer skin, by file name: `nurse-joy`, `shop_keeper`, `shop_keeper_2`, `ace_trainer_abel_04a5`… An unknown one gets one for its role. |
| `team` | Only for trainers. Up to six: `{ species, level?, heldItem?, moves?, ability?, shiny? }`. Unknown species, items or moves are left out with a warning. |
| `level` | For the whole team. Each Pokémon's own `level` wins. With neither, the team adapts to the player's level. |
| `skill` | How well it plays, 0 to 1. Without it, the one for its `battle.kind`. |
| `battle` | `format` (`singles`, `doubles`), `start` (`request`: talk to it; `sight`: it challenges you when it sees you), `rematch` (`false`: never again once beaten), `cooldown` (seconds before a rematch; default five minutes), `reward` (money when beaten), `kind` (`standard`, `gym_leader`, `elite_four`, `champion`), `items` (up to three, used in battle). |
| `shop` | Only for merchants. Categories: `[{ name, offers: [{ item, price, stock? }] }]`, prices in the player's money. `name` is a language key or plain text. With two or more categories, the player picks one first; each shows 12 offers per page. Up to 16 categories and 64 offers. `stock` is units per in-game day for all players together; without it, an offer never runs out. |
| `dialogue` | See below. |
| `movement` | `still` (default) or `free`. |

### Dialogue

Every line is a **language key** from your `.lang`, and one is picked at
random. `%s` in the text is the player's name.

| Field | When |
| --- | --- |
| `greeting` | When the player talks to it. |
| `options` | The buttons: `battle`, `shop`, `heal`, `close`. Default: the one for its role, and "Goodbye". |
| `challenge`, `victory`, `defeat` | Before a battle, when the player wins, when the player loses. |
| `cooldown` | When asked for a rematch too soon. |
| `hurt` | If the player hit it in the last ten minutes: it won't talk. |

With `greeting` or `options`, a window opens. Without them, touching the NPC
does what its role does, with no window: a merchant opens the shop, a nurse
heals, a trainer challenges.

### Putting NPCs in the world

**`spawnNpc({ npc, at, yaw?, tag? })`** puts one where you say. It looks up to
two blocks higher for room to stand. The result is `{ entityId }`.
`despawnNpc(entityId)` removes it.

**`npcMarker(blockId, npcs, options?)`** is for structures. A `.mcstructure`
can't carry an NPC's data, so you place a marker block where it should stand.
When the chunk loads, the marker turns into air and spawns the NPC its state
says.

```js
// When your script loads, not later: block components are registered on startup.
cobblemon.npcMarker("myaddon:npc_marker", { 0: "myaddon:surfer_kai", 1: "myaddon:nurse" });
```

The block needs the component, a tick and the state (`<addon>:npc`, 0–15):

```json
"description": {
  "identifier": "myaddon:npc_marker",
  "menu_category": { "category": "none" },
  "states": { "myaddon:npc": { "values": { "min": 0, "max": 15 } } }
},
"components": {
  "minecraft:custom_components": ["myaddon:npc_marker"],
  "minecraft:tick": { "interval_range": [10, 30] },
  "minecraft:geometry": "geometry.cooblemon_empty",
  "minecraft:material_instances": { "*": { "texture": "cooblemon_empty", "render_method": "blend" } },
  "minecraft:collision_box": false,
  "minecraft:selection_box": false
}
```

For more than 16 NPCs, add a second state and pass it as
`options.groupState`: the number is `group * 16 + npc`. `options.tag` goes to
every NPC the marker spawns.

**`pokemonMarker(blockId, pokemon, options?)`** does the same for Pokémon that
stand in your structures, like a Chansey in a Pokémon Center. Each number is
a `spawn` request (see [The Pokémon](#the-pokémon-spawn-and-give)); the state
is `<addon>:pokemon`.

```js
cobblemon.pokemonMarker("myaddon:pokemon_marker", { 0: { species: "chansey", level: 30 } });
```

A marker inside water (with `minecraft:liquid_detection` allowing water, and
placed waterlogged in your structure) leaves water behind instead of air: a
Magikarp in a pond doesn't leave an air pocket.

The [creator kit](../kit/README.md#structures) writes the marker blocks, their tables and the
markers inside your structures for you, zones included.

### What the NPC keeps

The NPC stores **which definition it comes from**, not a copy. If a new
version of your add-on changes a team or a price, NPCs already in the world
pick it up. Without your add-on, an NPC keeps its name and skin and says it
isn't attending.

Battles against your NPCs come with `npc` (its id) and `npcTag` in
`battle_start` and `battle_end`.

## Reply (`ack`)

`{ addon, api, ok, errors[], warnings[] }`. An **error** leaves that part out
(a species, a spawn entry); a **warning** lets it in without the failing
detail (an unknown move).

## Events

With `onCobblemonEvent(name, (data) => …)`. All of them carry `api` and,
except battle events, `player` (`{ id, name }`). `pokemon` is a summary:
`{ uuid, species, form, level, shiny, gender, nickname, ball, tag, teraType, terastallized, dynamaxLevel, gigantamaxFactor, dynamaxed }`
(`tag` is set by your add-on with `spawn` or `give`, `null` otherwise;
`teraType` and `terastallized` are API 5; `dynamaxLevel`,
`gigantamaxFactor` and `dynamaxed` are API 6).

| Event | Data | When |
| --- | --- | --- |
| `captured` | `player`, `pokemon`, `ball`, `source` (`wild`, `battle`, `raid`), `destination` (`party`, `pc`) | A capture was saved. |
| `battle_start` | `kind` (`wild`, `trainer`, `raid`, `pvp`), `players`, `opponent`, `raidTier`, `trainerName`, against an add-on NPC `npc` and `npcTag`, and in a raid `raidId` and `bossTag` (API 8) and `teraType` (API 16) | A battle starts. |
| `battle_end` | The same plus `result` (`win`, `loss`, `run`, `catch`, `aborted`) | A battle ends. |
| `level_up` | `player`, `from`, `pokemon` | Levels up (several levels at once are one event). |
| `evolved` | `player`, `from`, `pokemon` | Evolves. |
| `released` | `player`, `pokemon`, `from` (`pc`, `party`) | Is released. |
| `starter_chosen` | `player`, `pokemon` | The starter is chosen. |
| `pokedex_registered` | `player`, `species`, `status` (`seen`, `caught`) | First time seen or caught. |
| `item_used` | `player`, `item`, `count` (API 8), `slot`, `pokemon` (with `hp`, `maxHp` and `status`) | One of your `partyItems` was used on a party Pokémon. |
| `ui_button` | `player`, `addon`, `button`, `screen` (`summary`, `pc`), `place` (`{ kind: "party", slot }` or `{ kind: "pc", box, slot }`), `pokemon` (with `hp`, `maxHp` and `status`) | One of your `buttons` was picked. The screen is already closed. |
| `npc_purchase` | `player`, `npc` (`null` for Cobblemon Bedrock's own merchants), `npcTag`, `merchant` (its name), `item`, `price`, `category`, `wallet` (what the player has left) | Something was bought in a merchant's shop. |
| `wild_spawned` | `player` (the one it spawned around, or the one fishing; `null` for a Poké Snack), `pokemon` (as in `nearby`, without `distance`) | **API 3.** One of Cobblemon Bedrock's spawners put a wild Pokémon in the world. Sent two ticks later, once its level and form are set. |
| `fishing` | `player`, `stage` (`cast`, `approach`, `bite`, `end`), `rod`, `location`; `pokemon` on `bite`; `outcome` (`pokemon`, `item`, `nothing`, `escaped`, `cancelled`) and `item` on `end` | **API 3.** A player's fishing. See [Fishing](#fishing). |
| `pokemon_encountered` | `player`, `via` (`battle`, `capture`, `scan`), `pokemon` (as in `nearby`, without `distance`) | **API 3.** A player came across a wild Pokémon: a battle with it started, a Poké Ball was thrown at it outside battle, or the Pokédex scanner registered it. Sent every time, not only the first; `pokemon.entryId` says which spawn entry it came from. |
| `mega_evolution` | `phase` (`start`, `swap`, `end`), `kind`, `player` (the trainer), `viewers` (`{ id, name, battleCamera }`), `pokemon`, `megaForm`, `accessory` (**API 26**, the offhand item), `animationAddon`, `entityId`, `location` (`{ x, y, z, dimension }`), `durationMs`, `swapAtMs`; `interrupted` on `end` | **API 4.** A mega evolution in battle that plays an add-on's animation. See [Mega animation](#mega-animation). |
| `terastallization` | `phase` (`start`, `swap`, `end`, `lost`), `kind`, `player`, `pokemon`, `teraType`, `entityId`, `location`; on `start`/`swap`/`end` also `viewers`, `animationAddon` (`null`: Cobblemon Bedrock's short one), `durationMs`, `swapAtMs`; `interrupted` on `end`; `reason` (`battle_end`, `fainted`, `recalled`) on `lost` | **API 5.** See [Terastallization](#terastallization). |
| `dynamax` | `phase` (`start`, `swap`, `end`, `lost`), `kind`, `player`, `pokemon`, `gigantamax`, `entityId`, `location`; on `start`/`swap`/`end` also `viewers`, `gigantamaxForm`, `animationAddon` (`null`: Cobblemon Bedrock's short one), `durationMs`, `swapAtMs`; `interrupted` on `end`; `reason` (`turns_over`, `battle_end`, `fainted`, `recalled`) on `lost`; `height` (API 10, blocks once grown) | **API 6.** See [Dynamax and Gigantamax](#dynamax-and-gigantamax). |
| `zmove` | `phase` (`start`, `charge`, `end`), `kind`, `player`, `viewers`, `pokemon`, `move` (the regular move), `zMove`, `zKind` (`type`, `signature`, `status`), `type`, `crystal`, `animationAddon` (`null`: Cobblemon Bedrock's short one), `entityId`, `location`, `durationMs`, `chargeAtMs`; `interrupted` on `end` | **API 12.** See [Z-Moves](#z-moves). |
| `raid_end` | `raidId`, `source` (`addon`, `den`), `addon`, `raidTier`, `result` (`won`, `failed`; API 16 `timeout`, `aborted`), `boss` (`species`, `form`, `level`, `tag`; API 16 `terastallized`, `teraType`), `bossTag`, `players` (each `player`, `result` (`won`, `fainted`, `left`; API 16 `lost`; API 22 `timeout`, out of `turnLimit` turns), `damage`, `captured`); API 18 `allies` (each `name`, `result` (`won`, `lost`, `fainted`), `damage`) | **API 8.** A raid ended for everyone, after the catch phase. Also for Cobblemon Bedrock's raid dens. See [Dynamax raids](#dynamax-raids). |
| `raid_shield` | `phase` (`up`, `hit`, `down`), `count`, `remaining`, `reason` (`broken`, `fainted`) on `down`, `player` (who landed the hit; `null` on `up`), `entityId`, `location`, `raidId`, `source`, `addon`, `raidTier`, `boss`, `bossTag` | **API 14.** A raid boss's shields appear, take a hit or go down. See [Dynamax raids](#dynamax-raids). |
| `raid_timer` | `raidId`, `addon`, `bossTag`, `timeLeft` (whole seconds); after a faint, `penalty` and `player` (API 18: `ally` instead, for an AI ally) | **API 16.** Time left in a raid with `timeLimit`, every 10 seconds while someone battles and after each `faintPenalty`. See [Dynamax raids](#dynamax-raids). |
| `raid_cheer` | `raidId`, `addon`, `bossTag`, `player`, `cheer` (`attack`, `defense`, `heal`), `remaining` | **API 17.** A player used the Cheer button in a raid with `cheers`. The effect has already reached every player. See [Dynamax raids](#dynamax-raids). |
| `raid_turn` | `raidId`, `addon`, `bossTag`, `player`, `turn` (from 1), `remaining` | **API 22.** A turn of one player's battle ended, in a raid with `turnLimit`. Each player has their own count; at `remaining: 0` that player is out. See [Dynamax raids](#dynamax-raids). |
| `dark_disobey` | `player`, `pokemon`, `chosenMove`, `usedMove` | **API 25.** A player's dark Pokémon didn't obey and used another move. The battle log already says so. See [Dark Pokémon](#natural-dark-pokémon). |

**In a chat message**, every parameter of a `rawtext` must be an object: the
level goes as `{ text: "10" }`. A bare number makes `sendMessage` fail with
"Native variant type conversion failed".

## Actions and queries

`registerAddon` returns a client to ask Cobblemon Bedrock to do things or tell
you things. Every call returns a promise:

- it resolves **one tick later at the earliest**, never instantly;
- it rejects with the reason if the request is invalid (an unknown species,
  a player who isn't online…);
- requests made before Cobblemon Bedrock accepts your registration wait for
  it, so you can use the client right away.

```js
const cobblemon = registerAddon({ addon: "myaddon", /* … */ });

const { entityId } = await cobblemon.spawn({
  pokemon: { species: "articuno", level: 50, shiny: true, tag: "altar" },
  nearPlayer: player,
  battle: player,
});
```

Players can be given as the `Player` object, their id or their name. They
must be online.

### The Pokémon (`spawn` and `give`)

Only `species` is required. Anything left out is decided as usual: random IVs
and nature, level-up moves, and a level from the species' spawn rules.

| Field | Notes |
| --- | --- |
| `species` | `articuno` (a Cobblemon Bedrock species) or `myaddon:species`. |
| `form` | A form id (its aspect): `alolan`, `galarian`… |
| `level` | 1–100. |
| `shiny`, `alpha` | `true` / `false`. |
| `gender` | `male`, `female`, `genderless`. |
| `nature` | `modest`, `adamant`… |
| `ivs`, `evs` | Some or all of the six stats. IVs 0–31; EVs 0–252, 510 in total. |
| `ability` | An ability id. |
| `moves` | 1 to 4 move ids (Showdown ids, as in the mod). |
| `heldItem` | An item id. |
| `friendship` | 0–255. |
| `nickname` | Up to 32 characters. |
| `tag` | Up to 64 characters. **It stays with the Pokémon** and appears as `pokemon.tag` in every event about it (`captured`, `level_up`, `evolved`, `released`…). Use it to recognize "the Articuno from my altar". |
| `dark` | API 23. `true` for a [dark Pokémon](#dark-pokémon). |
| `dynamaxLevel` | **API 31.** 0–10, as if it had eaten Dynamax Candy. With `give` it's stored whether the Pokémon goes to the party or the PC; with `spawn` the wild one keeps it when caught. On the boss of a raid with `dynamax`, it also raises its HP (see [Dynamax raids](#dynamax-raids)). |
| `gigantamaxFactor` | **API 31.** `true` for the Gigantamax Factor, as with Max Soup. Only for species with a Gigantamax form: on any other species the request fails. |

There are no limits on what you can ask for: shiny, legendary or perfect-IV
Pokémon are all allowed. What doesn't exist is rejected (an unknown nature,
move or item); it's never silently changed. `/scriptevent
cooblemon:debug.registry` shows how many actions and queries each add-on has
made.

### Wild Pokémon options

**API 13** (Cobblemon Bedrock 1.8.17 or later). Only for `spawn`, all
optional; without them a spawned Pokémon behaves as before.

| Option | Notes |
| --- | --- |
| `pokemon.hpMultiplier` | 1–100. Multiplies its HP in battle, in normal battles and in raids (there, on top of the tier's own multiplier). Damage and healing that depend on maximum HP grow with it. If it's caught, it's stored with its normal HP, in the same proportion. |
| `pokemon.skill` | 0–1, the same scale as an NPC's `skill`. It picks its moves with the NPCs' AI: estimated damage, type matchups, status moves when they're useful. `1` always takes the best move it finds; lower values sometimes take the second best. Without it, moves are random, like any wild Pokémon's. It also works in raids. |
| `pokemon.shiny: "natural"` | Rolls shiny with the game's normal odds, including the Iris Charm of a nearby player and the closest player's battle chain. The result's `shiny` says how it came out. Without `shiny` it's never shiny, as before. |
| `herd` | The entity id of a wild Pokémon. The new one joins its herd, follows its leader and gets the same `herdId` in `nearby`. If that Pokémon has no herd yet, it starts one and leads it. Both must be in the same dimension, within 20 blocks. |
| `pokemon.teraType` | **API 16.** Its Tera Type, `normal` to `stellar`. A wild one keeps it when caught; in a Tera raid (`terastallized`), the boss fights with it. It also works in `give`. Ignored for Ogerpon and Terapagos, whose Tera Type is fixed. |
| `pokemon.scale` | **API 16.** Its size, times its normal one (1–48), through the same 32-step table as Dynamax, so it lands on the nearest step. Only the look: its hitbox and stats don't change. It stays in battle and after it. If you also pass `animation: false` in a Dynamax `raid`, `scale` wins. |

```js
// A boss for a normal battle: the player can use the whole party.
await cobblemon.spawn({
  pokemon: { species: "tyranitar", level: 60, hpMultiplier: 3, skill: 1, catchable: false },
  nearPlayer: player,
  battle: player,
});

// A herd that moves together, with normal shiny odds.
const at = { dimension: "overworld", x: 100, y: 64, z: 100 };
const leader = await cobblemon.spawn({ pokemon: { species: "mightyena", level: 24, shiny: "natural" }, at });
for (let i = 1; i <= 4; i++) {
  await cobblemon.spawn({
    pokemon: { species: "poochyena", level: 15, shiny: "natural" },
    at: { ...at, x: at.x + i },
    herd: leader.entityId,
  });
}
```

- Herds work as Cobblemon Bedrock's own: if the leader is caught, defeated or
  gets lost, another member takes over, preferably from the same evolution
  line. If the herd has an alpha and someone provokes it, the whole herd can
  turn hostile.
- An alpha you spawn still brings its own herd, as before; one spawned with
  `herd` doesn't.
- A herd stops being kept together when the world is reloaded; spawning
  another member with `herd` starts it again.
- An older base ignores `hpMultiplier`, `skill` and `herd`, and rejects
  `shiny: "natural"` with an error.

### Actions

| Call | What it does | Result |
| --- | --- | --- |
| `spawn({ pokemon, at \| nearPlayer, battle?, raid?, herd? })` | Spawns a wild Pokémon. `at: { dimension, x, y, z }` or `nearPlayer` (two blocks next to them). `battle: player` starts a battle with that player right away. `pokemon.catchable: false` makes it impossible to catch (an event boss). **API 9:** `raid: { raidTier, … }` makes it a raid boss that players start with the Equipo Ball (see [Dynamax raids](#dynamax-raids)). **API 13:** `herd`, and more options for the Pokémon: see [Wild Pokémon options](#wild-pokémon-options). | `{ entityId, battle, shiny }` |
| `give({ player, pokemon, destination? })` | Gives a Pokémon to a player. `destination`: `party` (default, the PC if the party is full) or `pc`. `pokemon.ball`: the Poké Ball it comes in (`cooblemon:ultra_ball`…). It's registered in their Pokédex as caught. | `{ destination, pokemon }` |
| `startBattle(player, entityId)` | A battle against a wild Pokémon already in the world. | `{ battle }` |
| `startRaid({ entity, players, raidTier, dynamax?, animation?, shields?, capture?, catchRate?, loot?, stationDistance?, terastallized?, timeLimit?, faintPenalty?, revive?, cheers?, cheerCount?, allies?, teraCharge?, dynamaxLimit?, turnLimit? })` | **API 8.** A Dynamax raid for 1–4 players against a wild Pokémon you spawned. API 16: Tera raids, tiers 6–7 and a time limit. API 17: coming back after fainting and cheers. API 18: AI allies. API 19: `teraCharge`. API 20: `players` takes `{ player, pokemon }`. API 32: or `{ player, rental }`. API 33: `sharedTurns`, `maxMoveChance`. API 21: `dynamaxLimit`, `dynamax` in allies. API 22: `turnLimit`. See [Dynamax raids](#dynamax-raids). | `{ raidId, entityId, players, notStarted, reasons }` |
| `endRaid(raidId, { result })` | **API 16.** Ends one of your raids now: `won` (to the catch phase), `lost` or `aborted`. See [Dynamax raids](#dynamax-raids). | `{ raidId, result }` |
| `createRental(player, pokemon)` | **API 32.** A rental Pokémon for a player, described like `give`'s (no `ball`). Nobody gets it; use it in `startRaid`. See [Rental Pokémon](#rental-pokémon). | `{ rental }` |
| `updateRental(rental, changes)` | **API 32.** `hp`, `heal`, `cure`, `heldItem`, `pp` of a rental, between battles. See [Rental Pokémon](#rental-pokémon). | `{ rental }` |
| `releaseRental(rental)` | **API 32.** Forgets a rental. See [Rental Pokémon](#rental-pokémon). | — |
| `setRaidPokemon(player, pokemon)` | **API 20.** The Pokémon (`uuid` from `party`) a player takes into their next raid of yours, Equipo Ball raids included; `null` clears it. Rejected if it isn't in their party or can't battle. See [Dynamax raids](#dynamax-raids). | — |
| `heal(player)` | Heals the whole party, like a healing machine. | — |
| `setMove(player, uuid, slot, move, { allowAll? })` | **API 28.** Puts `move` in slot 0–3 of a party Pokémon (not in battle or a raid). Takes only a move it can use now: from `levelUp` or `benched` in [`learnableMoves`](#pokémon-details-and-moves). With `allowAll: true`, also its `tm`, `egg` and `tutor` moves (a paid tutor, say), never one outside its learnset. Rejected if it already knows the move, or if `slot` is past the next free one. The new move starts with full PP; the others keep theirs and their PP Ups. The move it replaces goes to `benched`, so it can be put back later. | `{ pokemon, benched }` (`pokemon` as in `pokemonDetails`) |
| `pokedexScan(player, entityId)` | **API 29.** Registers a wild Pokémon in the player's Pokédex as seen, the same way Cobblemon Bedrock's Pokédex scanner does. See [Pokédex pages](#pokédex-pages). | `{ species, form, gender, shiny, level, newlySeen, pokemon }` |
| `spawnNpc({ npc, at, yaw?, tag? })` | Puts one of your NPCs in the world. See [NPCs](#npcs). | `{ entityId }` |
| `despawnNpc(entityId)` | Removes one of your NPCs. | — |
| `markZone(zone, at)` | Marks the center of one of your zones. See [Spawn zones](#spawn-zones). | `{ added }` |
| `updatePokemon(player, uuid, changes)` | Changes a Pokémon in the party (not in battle). `changes`: `heal` (HP, or `"full"`; also revives), `cure` (status), `levels` (like a Rare Candy, new moves included; from Cobblemon Bedrock 1.8.17 it never evolves by itself: the player is told in chat and evolves it from its summary, so `evolved` is always `false` and the [`evolved`](#events) event tells you when it happens), and `nature`, `ivs`, `evs`, `ability`, `moves`, `heldItem`, `friendship`, `nickname`, `tag` as above; `dynamaxLevel` (0–10) and `gigantamaxFactor` (API 6, only for species with a Gigantamax form); `teraType` (API 7: rejected for Ogerpon and Terapagos, whose Tera Type is fixed, and when the Pokémon already has that type, so charge for it only once the promise resolves). HP isn't refilled by the other fields. Unknown fields are ignored, so on an older base check the returned Pokémon. | `{ pokemon, evolved }` |

### Queries

| Call | Result |
| --- | --- |
| `party(player)` | `{ pokemon: [...] }`: the party, as event summaries (with `tag`). |
| `pokemonDetails(player, uuid)` | **API 28.** `{ pokemon }`: everything about one Pokémon of the party or the PC, in battle too. See [Pokémon details and moves](#pokémon-details-and-moves). |
| `rentalDetails(rental)` | **API 32.** `{ rental }`: a rental Pokémon as it is now. See [Rental Pokémon](#rental-pokémon). |
| `learnableMoves(player, uuid)` | **API 28.** The moves it can use now and the ones it could learn, by source. See [Pokémon details and moves](#pokémon-details-and-moves). |
| `pokedex(player, species?)` | `{ seen, caught, total, entries: [{ species, status, forms }] }`. `species` narrows the list. `forms` (API 3): `[{ form, status, genders, shinies }]`, per form as in Cobblemon's Pokédex (`form: null` is the base form); empty when only the species is known. |
| `pokedexIndex({ offset?, limit? })` | **API 29.** Every species in the Pokédex with its forms, a page at a time. Needs no player. See [Pokédex pages](#pokédex-pages). |
| `pokedexEntry(species, form?)` | **API 29.** Height, weight, Pokédex text, gender ratio and evolutions of a species or a form. See [Pokédex pages](#pokédex-pages). |
| `nearby({ player \| at, radius? })` | `{ pokemon: [{ entityId, species, form, level, shiny, alpha, gender, tag, source, entryId, bucket, herdId, dimension, location, distance }] }`: wild Pokémon, nearest first. `radius` 1–128 blocks (1–64 before API 3; default 16), up to 50 results. `source` (`world`, `snack`, `fishing`), `entryId` and `bucket` say where it came from; see [Spawn tables](#spawn-tables). `herdId` is shared by the Pokémon of one herd ([Herds](#herds)). `gender` (`male`, `female`, `genderless`) is API 29, and so it is in `wild_spawned` and `pokemon_encountered` too. |
| `species(id)` | Its data: name, number, types, base stats, abilities, catch rate, forms, `labels` (`gen1`, `starter`, `legendary`…), `evYield`, and which add-on registered it (`null` for Cobblemon Bedrock's own). `labels` and `evYield` are API 3. |
| `spawnTable({ player \| at \| snack, bucket?, area? })` | **API 3.** What can spawn there and how likely it is. See [Spawn tables](#spawn-tables). |
| `spawnDetail(ids)` | **API 3.** Cobblemon's own conditions for 1–32 entries. See [Spawn tables](#spawn-tables). |
| `spawnEntries(species?)` | **API 3.** `{ ids }`: every spawn entry id, world and fishing, or only a species' ones. What Cobblenav's `catalogue grant all` and `grant species` use. See [Spawn tables](#spawn-tables). |
| `fishingTable(player, bucket?)` | **API 3.** What can bite on the player's rod and how likely it is. See [Fishing](#fishing). |
| `sprites([{ species, form?, shiny? }])` | **API 3.** `{ sprites: [{ species, form, shiny, sprite, face }] }`: texture paths for 1–64 Pokémon, to use as-is in your UI (resource pack textures are shared between packs). `null` when there's none. From Cobblemon Bedrock 1.8.18, `face` is the square 64×64 side portrait of the party panel, the one its battle screens use (before, a 112×104 front face). For a Pokémon the player hasn't seen, use `textures/ui/dex/mod/platform_unknown`, the mod's "unknown" picture that Cobblemon Bedrock's Pokédex shows. |
| `itemInfo(ids)` | **API 3.** `{ items: [{ id, kind, nameKey, icon }] }` for 1–64 item or block ids, Cobblemon Bedrock's or Minecraft's. See [Item icons and names](#item-icons-and-names). |
| `battleGimmicks(player)` | **API 5.** `{ inBattle }`, and in a battle also `megaUsed`, `dynamaxUsed`, `teraUsed`, `zUsed`, `canMegaEvolve`, `canTerastallize`, `terastallized`, `teraType` and `pokemon` (the player's Pokémon in battle); API 6 adds `canDynamax`, `dynamaxed`, `gigantamax` and `dynamaxTurnsLeft`; API 8 adds `maxMoves`, what each move button turns into while dynamaxed (`move`, `maxMove`, `type`, `category`, `power`, `pp`, `maxPp`); API 12 adds `canZMove` and `zMoves`, what each move would become with the Z button on, only for the moves its crystal upgrades (`move`, `zMove`, `kind`, `type`, `category`, `power`, `pp`). See [One gimmick per battle](#one-gimmick-per-battle). |

### Pokémon details and moves

API 28. For a summary screen of your own ([The party summary as a chest
screen](SUMMARY_SCREEN.md) shows how to build one and keep it up to date).
Both queries take the `uuid` of a
Pokémon in the party or the PC; any other is an error. They only read: in a
battle they give what was saved at the end of the last turn, the same that
Cobblemon Bedrock's own summary shows.

`pokemonDetails(player, uuid)` gives the event summary plus:

| Field | What it is |
| --- | --- |
| `place` | `{ kind: "party", slot }` or `{ kind: "pc", box, slot }`. |
| `nature`, `natureKey` | Its nature and the language key of its name. |
| `ability`, `abilityKey`, `abilityDescKey` | Its ability, and the language keys of its name and description. Every ability has both, in all eleven languages. |
| `stats` | Its real stats, nature included: `{ hp, attack, defence, specialAttack, specialDefence, speed }`. |
| `hp` | `{ current, max }`. |
| `ivs`, `evs` | Same keys as `stats`. |
| `moves` | `[{ id, nameKey, type, category, power, accuracy, pp, maxPp }]`, in their order. `power` is `null` for status moves; `accuracy` is `null` for moves that never miss. |
| `heldItem` | Its item id, or `null`. Names and icons come from [`itemInfo`](#item-icons-and-names). |
| `friendship` | 0–255. |
| `status` | `poison`, `paralysis`…, or `null`. |
| `experience`, `experienceToNextLevel` | Total experience, and how much it still needs (0 at level 100). |
| `originalTrainer` | `{ name, id }` (the player's name and id), or `null` for Pokémon saved before Cobblemon Bedrock kept it. Either field can be `null`. |

Where, when and at what level it was caught isn't stored, so there's no
`caught` field.

`learnableMoves(player, uuid)` gives `{ current, levelUp, benched, tm, egg, tutor }`.
`current` is the ids of its moves now. The rest are lists of
`{ id, nameKey, type, category, power, accuracy, pp, known }`, and `known` is
true for the moves it has now:

| List | What's in it |
| --- | --- |
| `levelUp` | Level-up moves of its species **and form** up to its level, each with `level` (0 for the moves it learns on evolving). Regional forms have their own lists. |
| `benched` | Moves it knew and doesn't have now (Cobblemon's `benchedMoves`). TMs go here too: like the mod, a TM taught with four moves known waits here, and a move taken out of the four always comes here, so a TM is never lost. There's no separate list of TMs taught. |
| `tm`, `egg`, `tutor` | What it **could** learn by TM, as an egg move or from a tutor, even if it never did. |

A move is in one list only: the first of `levelUp`, `benched`, `tm`, `egg`,
`tutor`. [`setMove`](#actions) takes `levelUp` and `benched`, and the other
three with `allowAll`.

```js
const { pokemon } = await cobblemon.pokemonDetails(player, uuid);
const moves = await cobblemon.learnableMoves(player, uuid);
await cobblemon.setMove(player, uuid, 0, moves.benched[0].id);
```

### Pokédex pages

API 29. For a Pokédex of your own. `pokedex(player)` says what a player has
seen and caught; these three give the rest.

**`pokedexIndex({ offset?, limit? })`** lists every species, ordered by
national number, with add-on species at the end. It needs no player and
only reads. It comes in pages of `limit` entries (default 200, at most 300):
ask again with `offset: next` until `next` is `null`.

```js
const all = [];
for (let offset = 0; offset !== null; ) {
  const page = await cobblemon.pokedexIndex({ offset });
  all.push(...page.entries);
  offset = page.next;
}
```

The list has every species `pokedex(player)` counts in its `total`, so the
two always match and there are no gaps in the numbers. Species with
`available: false` are listed but can't be found or obtained yet (they
have no model of their own); show them as unknown.

Each entry is `{ species, number, nameKey, addon, available, forms }`. `forms` lists
the alternate forms only, as `[{ form, nameKey }]`; the base form always
exists and isn't listed. Battle-only forms (Mega, Gigantamax…) are left out,
as in Cobblemon's Pokédex. `form` is the same id `nearby`, `species` and
`pokedex` use (`alolan`, `galarian`…).

**`pokedexEntry(species, form?)`** gives one page. Without `form` (or with
`null`), the base form:

| Field | What it is |
| --- | --- |
| `number`, `nameKey`, `formNameKey` | National number, and the language keys of the species name and the form name (`null` for the base form). |
| `descKey` | Language key of the Pokédex text, in all eleven languages. A form with its own text uses it (`cooblemon.species.meowth-galar.desc`). `null` for add-on species: use `description`. |
| `description` | The text itself for add-on species; `null` for Cobblemon Bedrock's own. |
| `primaryType`, `secondaryType` | Of the form when it has its own. |
| `height`, `weight` | Metres and kilograms, of the form when it has its own (Galarian Meowth weighs 7.5 kg, the base one 4.2 kg). `null` if unknown. |
| `maleRatio`, `genderless` | Chance of being male, 0–1. Genderless species have `maleRatio: null` and `genderless: true`. |
| `preEvolution` | The species it evolves from, or `null`. |
| `evolutions` | `[{ species, form, method, item, requirements }]`. `method` is Cobblemon's variant (`level_up`, `item_interact`, `trade`, `block_click`); `item` is the item or block for `item_interact` and `block_click` (`cobblemon:water_stone`), otherwise `null`. `requirements` are Cobblemon's own, untouched: `{ variant: "level", minLevel: 16 }`, `{ variant: "friendship", amount: 160 }`… |

There is no category text ("Seed Pokémon"): Cobblemon doesn't have one.

**`pokedexScan(player, entityId)`** is an action. It registers a wild Pokémon
as seen with its species, form, gender and shiny, exactly like Cobblemon
Bedrock's Pokédex scanner. It fires `pokedex_registered` the first time the
player registers that species, and `pokemon_encountered` with `via: "scan"`
every time. It plays no sound and shows nothing: that's up to your screen.

It answers `{ species, form, gender, shiny, level, newlySeen, pokemon }`.
`newlySeen` is `true` when the species was new to this player, and
`pokemon` is the wild Pokémon as `nearby` describes it.

**API 30.** Scanning also decides the Pokémon's ability if it didn't have one
yet, with the usual odds for the hidden one, and keeps it: the battle and the
capture use that same ability. `pokemon.ability`, `pokemon.abilityKey` and
`pokemon.hiddenAbility` tell you which. `nearby` gives them too once the
ability is decided (scanned, fished, baited, or set by an add-on's `spawn`),
and `null` before that, because a wild Pokémon only gets its ability when
something needs it.

It fails when:

- the entity isn't loaded or isn't a Pokémon;
- it has a trainer (a player's Pokémon, or one in a pasture);
- it's in a battle, which covers raid bosses and trainers' Pokémon;
- it's the boss of a raid that hasn't started yet (`spawn` with `raid`);
- it's in another dimension or more than 128 blocks from the player.

```js
const { pokemon } = await cobblemon.nearby({ player, radius: 16 });
const result = await cobblemon.pokedexScan(player, pokemon[0].entityId);
if (result.newlySeen) console.log(`${player.name} registered ${result.species}`);
```

### Item icons and names

Cobblemon Bedrock's items declare their icon by an atlas name, so another
add-on can't tell which texture to draw. `itemInfo(ids)` tells it:

```js
const { items } = await cobblemon.itemInfo(["cooblemon:poke_ball", "minecraft:sand", "cooblemon:oran_berry"]);
// [{ id: "cooblemon:poke_ball", kind: "item", nameKey: "item.cooblemon:poke_ball", icon: "textures/items/poke_ball" },
//  { id: "minecraft:sand", kind: "block", nameKey: "tile.sand.default.name", icon: "textures/blocks/sand" }, …]
```

- `icon` is a texture path to use as-is in your UI. A block without a flat
  item drawing gives one face of the block (the side, or the whole block);
  grass, leaves and water are stored grey and tinted by the game. `null`
  when there's none.
- `nameKey` is the lang key of its name: show it with `{ translate: nameKey }`
  (or `%nameKey` in a label) and the player sees it in their language.
- Cobblemon Bedrock's item icons follow `textures/items/<name>`, but don't
  rely on it: some share a drawing, and blocks don't.
- In a [chest screen](CHEST_SCREENS.md) you can also put the real item in a
  slot; the game then draws it, 3D blocks included.

### Spawn tables

`spawnTable` answers "what can I find here?", worked out the same way
Cobblemon Bedrock's spawner draws: **first the rarity bucket, then an entry
within it**, by weight, among the entries whose conditions hold there.

- `player`: where the player stands. `at`: a point `{ dimension, x, y, z }`.
  `snack`: the position of a Poké Snack placed in the world; then the table
  uses the snack's own buckets and the bias of its seasonings. The placed
  Poké Snack is the block `cooblemon:poke_snack` (the item has the same id),
  so you can find it with `block.typeId` or `dimension.getBlock()`.
- `bucket`: only that bucket. A whole biome can have dozens of entries; one
  bucket at a time keeps the answer small.
- `area` (with `player`): the **area** around the player instead of one
  spot. Cobblemon Bedrock's spawner places wild Pokémon 16 to 64 blocks away
  from each player; `area` samples places there the same way it does (12 by
  default, `{ positions: 1–32 }` to change it) and averages. It takes a few
  ticks. The result adds `area: { positions, biomes }`, and each entry
  `positions` (in how many of those places it can spawn); `weight` is then the
  highest it had, like Cobblemon's.

```js
const table = await cobblemon.spawnTable({ player, bucket: "rare" });
// table.buckets: [{ bucket: "common", chance: 0.938 }, …]
// table.entries: [{ id: "bulbasaur-1", species: "bulbasaur", form: null, bucket: "rare",
//                   weight: 18, chance: 0.12, levels: { min: 5, max: 32 }, alpha: false, herd: null,
//                   conditions: { biome: "is_jungle", light: "surface", … },
//                   place: { biome: "minecraft:jungle", biomeTags: ["cobblemon:is_jungle", …],
//                            positionType: "grounded", fluid: null } }, …]
```

- `entries[].chance` is the chance **within its bucket**. Multiply it by the
  bucket's `chance` for the overall one. A bucket can have a chance and no
  entries there: that attempt spawns nothing, as in Cobblemon.
- `entries[].form` is written as everywhere else in the API (`alolan`,
  `hisuian`, `east`…), so you can pass it as-is to `sprites`, `spawn` or
  `give`. `alola_bias`, `galar_bias` and `hisui_bias` are Cobblemon's
  "region bias" forms (`Hisui-Bias`): they look like the base form and only
  change what the Pokémon evolves into (a `hisui_bias` Cyndaquil ends as a
  Hisuian Typhlosion), so `sprites` gives the base form's images for them.
- `entries[].id` is the entry's **stable id** (`bulbasaur-1`, Cobblemon's own),
  the same in every world. Several rules of one entry (one per biome, day and
  night…) share it. `wild_spawned` and `nearby` give the `entryId` of each wild
  Pokémon, so you can keep a catalogue of the entries a player has seen.
- `conditions` are Cobblemon Bedrock's, already converted from Cobblemon's:
  `biome` (a biome tag), `light` (`surface`, `cave`, `day`, `night`),
  `dimension`, `habitat`, `weather` (`any`, `clear`, `rain`), and when they
  apply `minY`/`maxY`, `baseBlocks`, `nearbyBlocks`, `zones`, `moonPhases`
  (0 = full moon), `timeRange` (`dusk`, `twilight`…), `thunder`,
  `pokeSnack`, `slimeChunk` and `coords`.
- `weight` includes Cobblemon's weight multipliers that apply there and then
  (night, thunderstorm, moon phase, a Poké Snack, nearby blocks…);
  `baseWeight` is without them, and `weightMultipliers` lists them.
- `place` says where the entry falls: `biome` (the Bedrock biome id of the
  spot; with `area`, of the first sampled place where it fits, like
  Cobblemon's `firstFitting`), `biomeTags` (Cobblemon's tags for that biome:
  `cobblemon:is_arid`, `cobblemon:is_mountain`…), `positionType`
  (`grounded`, `submerged`, `surface`, `seafloor`) and `fluid` (`water`,
  `lava` or `null`). It's what Cobblenav uses to pick the platform under each
  Pokémon: first the fluid and position type (water, lava), then the biome
  tags (sand for `is_arid`, stone for `is_mountain`, grass for `is_plains`…).
- `herd` describes the entry when it is a herd; see [Herds](#herds).
- Fishing entries are in `fishingTable`, below.
- `spawnEntries()` lists every entry id there is (world and fishing, as
  Cobblemon's world spawn pool, add-on entries included), and
  `spawnEntries("pikachu")` only a species' ones: what you need to mark them
  all as seen in a catalogue. The list is long, so the library fetches it
  in a few requests.

**Detail.** `spawnDetail(ids)` gives Cobblemon's own conditions for up to 32
entries, merged with their presets as Cobblemon does: what Cobblenav's detail
view shows (light and sky light ranges, open sky, slime chunk, coordinates,
structures, blocks…). The fields and values are Cobblemon's, Java ids and tags
included; `blocks` translates each block or block tag they mention into
Bedrock block ids, and `blockInfo` gives the icon and lang key of each of
those ids (as `itemInfo` does); `partialBlocks` lists the ones that are
incomplete because they use Java vanilla tags that don't ship with Cobblemon
(`#cobblemon:natural`, "any natural ground", is one). Some of these conditions are approximated by
Cobblemon Bedrock's spawner (light becomes day, night or cave) or can't be
checked at all (structures): `spawnTable`'s `conditions` are the ones that
really apply.

```js
const { details, blocks } = await cobblemon.spawnDetail(["gastly-1"]);
// details[0]: { id: "gastly-1", pokemon: "gastly", positionType: "grounded",
//   bucket: "common", weight: 72, level: "6-31", presets: ["natural"],
//   conditions: [{ biomes: ["#cobblemon:is_overworld", …], minSkyLight: 0, maxSkyLight: 0,
//                  maxLight: 0, neededBaseBlocks: ["#cobblemon:natural"] }],
//   anticonditions: [{ biomes: ["#cobblemon:is_deep_dark"] },
//                    { neededBaseBlocks: ["minecraft:farmland"] }],
//   weightMultipliers: [{ multiplier: 1.25, condition: { isPokeSnack: true } }] }
// blocks["minecraft:farmland"]: ["minecraft:farmland"]
// blockInfo["minecraft:farmland"]: { icon: "textures/blocks/dirt", nameKey: "tile.farmland.name" }
// partialBlocks: ["#cobblemon:natural"]
```

Each detail also has `type` (`pokemon` or `pokemon-herd`, as in Cobblemon)
and `herd` (the same as in `spawnTable`, or `null`).

### Herds

**API 3.** Cobblemon's herds (`pokemon-herd` entries, about two thousand:
alpha herds like `venusaur-alpha-1` and plain ones like `bulbasaur-herd-1`)
spawn as in Cobblemon. A herd competes in the draw as **one** entry, with its
own weight. When it wins, it takes the rest of that spawn pass: one level is
rolled for the whole herd, then members are picked one at a time until it
reaches `maxSize` or the pass runs out of room. First a leader, if one can
spawn; then followers by weight, each at most `maxTimes`, and only those whose
`herdLevels` include the herd's level. A member's level is the herd's,
clamped to its `levels` and moved at random by its `levelOffset`.

In `spawnTable` and `spawnDetail` a herd entry has `herd`:

```js
// entries[i].herd for "bulbasaur-herd-1":
// { maxSize: 4, levels: { min: 5, max: 53 },
//   members: [
//     { species: "bulbasaur", form: null, alpha: false, leader: false, follower: true,
//       weight: 80, maxTimes: 7, levels: { min: 8, max: 29 }, levelOffset: { min: -3, max: 3 } },
//     { species: "ivysaur", … }, { species: "venusaur", … }] }
```

- `species` and `form` of a herd entry are only its face: the leader, or the
  member with the most weight. The members are in `herd.members`.
- `levels` of a herd entry are the herd's.
- Every member that spawns is reported by `wild_spawned` with the herd's
  `entryId`, and with the same `herdId`; `nearby` gives `herdId` too.
- A Poké Snack doesn't attract herds, as in Cobblemon: a `snack` table leaves
  them out.

### Fishing

`fishingTable(player, bucket?)` is the fishing counterpart of `spawnTable`,
what Cobblenav's Fishingnav shows. It reads what an add-on can't: while the
player is fishing, the cast rod and the bobber; otherwise the rod in hand (or
the first one in the inventory) and the water the player is looking at. The
rod's bait, Lure and Luck of the Sea count as they do when fishing.

```js
const fishing = await cobblemon.fishingTable(player);
// fishing.stage: "idle" | "waiting" | "approach" | "bitten"
// fishing.rod: { id: "cooblemon:love_rod", ball: "cooblemon:love_ball", lineColor: "#…",
//               icon: "textures/items/love_rod", nameKey: "item.cooblemon:love_rod",
//               ballIcon: "textures/items/love_ball", ballNameKey: "item.cooblemon:love_ball" }
// fishing.bait: { item: "cooblemon:love_sweet", count: 3, seasonings: [],
//                 icon: "textures/items/love_sweet", nameKey: "item.cooblemon:love_sweet" }
// fishing.pokemonChance: 0.8416  (a bite is a Pokémon, not an item)
// fishing.buckets: [{ bucket: "common", chance: 0.83 }, …]
// fishing.entries: [{ id: "magikarp-1", species: "magikarp", bucket: "common",
//                     chance: 0.4, conditions: { biome: "ocean", … }, … }, …]
```

- The overall chance of an entry is `pokemonChance × bucket chance × chance`.
- `conditions` adds the fishing ones: `minLureLevel`/`maxLureLevel`,
  `belowLureLevel` (it stops biting from that level up), `slimeChunk`, `rod`
  and `bait` (entries that need a specific rod or bait).
- `entries[].id` works with `spawnDetail`, and `wild_spawned` gives it for
  what is fished up.

The `fishing` event follows a player's fishing: `cast`, `approach` (something
starts swimming to the bobber; Cobblenav closes its Fishingnav here and doesn't
let it open until the fishing ends), `bite` and `end` (with `outcome`).

## HUD

**API 3.** In Bedrock, a custom HUD can only get data from scripts through the
title and subtitle text (`#hud_title_text_string` in `hud_screen.json`).
Cobblemon Bedrock already uses both for its party panel and the Pokédex
scanner, and there's only one title: if your add-on sent titles too, the
party panel would flicker or vanish. So don't send them. Give your marks and
lines to `hud(player, content)` and Cobblemon Bedrock puts them in the title
it sends:

```js
await cobblemon.hud(player, {
  marks: ["radar", "dot_3_5"],                 // in the title as |myaddon:radar||myaddon:dot_3_5|
  lines: [`${x} ${y} ${z}`, { translate: "myaddon.hud.tracking" }],  // title rows 0, 1…
});
await cobblemon.hud(player, null);             // take it all away
```

- **Marks** go in the title as `|<addon>:<mark>|`. Your JSON UI shows a
  control when the title contains its mark, the way the party panel does.
  Make sure no mark of yours is part of another (`dot_1` is in `dot_12`;
  end them with a letter or pad the numbers: `dot_01`).
- **Lines** are the first rows of the title, from row 0 on (`firstRow` in the
  reply); the marks come after them. A label can only show the whole title:
  put it in a panel that clips, shifted up `row × line height`, so only your
  line shows. Keep each line short enough for your box, since a line that
  wraps pushes the next ones down. Lines can't contain `|`. Only one add-on's
  lines are shown at a time: the last one that started sending them.
- **Changed in API 3 (Cobblemon Bedrock 1.8.14):** lines used to be in the
  subtitle from row 24. They moved because the party panel draws the
  subtitle: every change there made it lay out its portraits again, and the
  game stuttered on each `hud` call. Read `#hud_title_text_string` instead of
  `#hud_subtitle_text_string` and use rows 0, 1… instead of 24, 25….
- The title starts with `§0§0§r`, which Cobblemon Bedrock's `hud_title_text`
  hides (`§r` keeps your first line from turning black). **Don't redefine `hud_title_text`**:
  that would break the hiding for everyone.
- It stays until you change it or the player leaves. Not shown while the
  player scans with the Pokédex, which takes the title.
- Send it when something changes, not every tick. Sending the same content
  again sends nothing.

In your resource pack, add your control to the HUD with `modifications`, so it
doesn't replace Cobblemon Bedrock's (defining `controls` of an existing element
does):

```json
{
  "namespace": "hud",
  "root_panel": {
    "modifications": [
      { "array_name": "controls", "operation": "insert_back",
        "value": [{ "myaddon_hud@myaddon_hud.root": {} }] }
    ]
  }
}
```

and read the title with a binding:

```json
"bindings": [
  { "binding_name": "#hud_title_text_string", "binding_type": "global" },
  { "binding_type": "view",
    "source_property_name": "(not ((#hud_title_text_string - '|myaddon:radar|') = #hud_title_text_string))",
    "target_property_name": "#visible" }
]
```

The example add-on's `/scriptevent ejemplo:hud` is a working one.

## Chest screens

**API 3.** Menus drawn inside a chest's inventory screen, the technique
Cobblemon Bedrock uses for its PC, Pokédex and battle screens. Unlike a form,
the screen updates live: no closing and reopening on every tap. The library
has the engine; your resource pack draws the screen. See
[Chest screens](CHEST_SCREENS.md) for the whole recipe; the example add-on's
Spawn Radar is a working one. For a summary screen with live data, see
[The party summary as a chest screen](SUMMARY_SCREEN.md).


## Sounds

**API 3.** Cobblemon Bedrock's sounds live in its resource pack, so your
add-on can play them with `player.playSound(id)` or
`dimension.playSound(id, location)`, without shipping copies. The ones below
are part of the API: they won't be renamed or removed without a new API
version. Any other `cooblemon.*` sound may change at any time.

| Sound | When Cobblemon Bedrock plays it |
| --- | --- |
| `cooblemon.pc.on` | A PC or chest screen opens. |
| `cooblemon.pc.off` | It closes. |
| `cooblemon.pc.click` | A button is pressed in a chest screen. |
| `cooblemon.pc.grab` | A Pokémon is picked up in the PC. |
| `cooblemon.pc.drop` | It's put down. |
| `cooblemon.pc.release` | It's released. |
| `cooblemon.gui.trade` | A trade goes through. |
| `cooblemon.pokedex.scan_open` | The Pokédex scanner opens. |
| `cooblemon.pokedex.scan_close` | It closes. |
| `cooblemon.pokedex.scan_detail` | It locks onto a Pokémon. |
| `cooblemon.pokedex.scan_register` | A new Pokémon is registered. |
| `cooblemon.fishing.cast` | A Poké Rod is cast. |
| `cooblemon.fishing.reel_in` | It's reeled in. |
| `cooblemon.fishing.notification` | Something bites. |
| `cooblemon.fishing.splash_small` | A small splash on the water. |
| `cooblemon.fishing.splash_big` | A big one. |
| `cooblemon.poke_ball.throw` | A Poké Ball is thrown. |
| `cooblemon.poke_ball.hit` | It hits the Pokémon. |
| `cooblemon.poke_ball.open` | It opens. |
| `cooblemon.poke_ball.shake` | It shakes while catching. |
| `cooblemon.poke_ball.break` | The Pokémon breaks free. |
| `cooblemon.poke_ball.capture_succeeded` | The catch works. |
| `cooblemon.poke_ball.send_out` | A Pokémon is sent out. |
| `cooblemon.poke_ball.recall` | It's recalled. |
| `cooblemon.evolution.full` | An evolution ends. |
| `cooblemon.healing_machine.active` | The healing machine heals. |
| `cooblemon.particle.shiny_chime` | A shiny Pokémon sparkles. |
| `cooblemon.status.up` | A stat goes up in battle. |
| `cooblemon.status.down` | A stat goes down. |

Cries follow a pattern: `cooblemon.pokemon.cry.<species>`
(`cooblemon.pokemon.cry.pikachu`), for every species that has one.

## Debugging

- Content log: `[myaddon] registered…`, `[myaddon] error: …`,
  `[myaddon] warning: …`, and Cobblemon Bedrock's own with `[cooblemon/api]`.
- `/scriptevent cooblemon:debug.registry`: the registry state, each add-on
  with its species, errors and warnings, and the maximum message size.
