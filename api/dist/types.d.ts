/**
 * Public types of the Cobblemon Bedrock API: what an add-on sends and what it
 * receives. They are the contract described in `docs/REFERENCE.md`; changing
 * them incompatibly bumps the API's major version.
 */
import type { RawMessage } from "@minecraft/server";
/** The six stats, with the port's names (`defence`, not `defense`). */
export interface Stats {
    hp: number;
    attack: number;
    defence: number;
    specialAttack: number;
    specialDefence: number;
    speed: number;
}
export type ElementalType = "normal" | "fire" | "water" | "grass" | "electric" | "ice" | "fighting" | "poison" | "ground" | "flying" | "psychic" | "bug" | "rock" | "ghost" | "dragon" | "dark" | "steel" | "fairy";
export type ExperienceGroup = "fast" | "medium_fast" | "medium_slow" | "slow" | "erratic" | "fluctuating";
/** An evolution, in Cobblemon's format. `requirements` may be omitted. */
export interface Evolution {
    id?: string;
    /** `item_interact`, `level_up`, `trade`… as in the mod. */
    variant: string;
    /** Resulting species: `myaddon:species` or a Cobblemon Bedrock one (`raichu`). */
    result: string;
    requiredContext?: string;
    consumeHeldItem?: boolean;
    learnableMoves?: string[];
    requirements?: Array<Record<string, unknown>>;
    [key: string]: unknown;
}
/** A form of the species. Its `name` is its id: the aspect (`alolan`), lowercase and with `_`. */
export interface SpeciesForm {
    name: string;
    aspects?: string[];
    primaryType?: ElementalType;
    secondaryType?: ElementalType | null;
    baseStats?: Stats;
    abilities?: string[];
    evolutions?: Evolution[];
    /** The form's level-up moves, as in the mod: `"10:confusion"`. */
    moves?: string[];
    battleOnly?: boolean;
}
/** What it drops when defeated, in Cobblemon's format. */
export interface Drops {
    amount: number;
    entries: Array<{
        item: string;
        percentage?: number;
        quantityRange?: string;
        rarity?: "common" | "rare";
    }>;
}
/** A species. Its `id` is also its entity's id: `myaddon:species`. */
export interface Species {
    id: string;
    name: string;
    nationalPokedexNumber: number;
    generation?: number;
    primaryType: ElementalType;
    secondaryType?: ElementalType | null;
    baseStats: Stats;
    evYield?: Stats;
    catchRate: number;
    baseExperienceYield: number;
    experienceGroup: ExperienceGroup;
    /** At least one. The hidden ability goes separately. */
    abilities: string[];
    hiddenAbility?: string | null;
    /** Male ratio (0–1), or `null` if genderless. */
    maleRatio?: number | null;
    eggGroups?: string[];
    preEvolution?: string | null;
    /** Only moves Cobblemon Bedrock's engine knows (or yours, from `moves`); others are skipped with a warning. */
    moves: {
        levelUp: Array<{
            level: number;
            move: string;
        }>;
        egg?: string[];
        tm?: string[];
        tutor?: string[];
    };
    evolutions?: Evolution[];
    forms?: SpeciesForm[];
    baseScale?: number;
    hitbox?: {
        width: number;
        height: number;
    };
    height?: number | null;
    weight?: number | null;
    drops?: Drops;
    /** Battle animations: name → `[animation id, seconds, 1 if it loops]`. */
    battleClips?: Record<string, [string, number, number?]>;
    /** Model points for particles: name → list of `[x, y, z]` in model pixels. */
    locators?: Record<string, number[][]>;
    /** Riding: style (`LAND`, `AIR`, `LIQUID`) → stat → `[min, max]`, and each style's kind. */
    riding?: {
        stats: Record<string, Record<string, [number, number]>>;
        keys?: Record<string, string>;
    };
    /** Shoulder: the clip for each side. */
    shoulder?: {
        left: string | null;
        right: string | null;
    };
}
/**
 * A form you add to a Cobblemon Bedrock species, like Cobblemon's
 * `species_additions` and resolvers.
 *
 * - **A form the species already has** (`hisui_bias` on `cyndaquil`): only its
 *   look changes. Give it `entity`, and from then on that form uses your model
 *   everywhere: spawns, sending it out, evolving. Data fields are ignored.
 * - **A new form**: its data as in `SpeciesForm` (anything missing is taken
 *   from the species), plus `entity` if it has its own model.
 */
export interface AddedForm extends SpeciesForm {
    /** Your entity with this form's model: `myaddon:cyndaquil_hisui_bias`. */
    entity?: string;
    /** Lang key (in your resource pack) for the form's name, shown after the species name. */
    label?: string;
    /** Battle animations of your entity; the species' are used for any it doesn't have. */
    battleClips?: Record<string, [string, number, number?]>;
    /** Model points of your entity, for particles. */
    locators?: Record<string, number[][]>;
}
/**
 * API 34. The body of a Cobblemon Bedrock species that has its data but no
 * model (Kartana, Kyogre, Pawmot…: `available: false` in `pokedex_entry`).
 */
export interface SpeciesImplementation {
    /** Your entity with the species' model: `myaddon:kartana`. A full Pokémon entity, like your species'. */
    entity: string;
    /** Battle animations of your entity. */
    battleClips?: Record<string, [string, number, number?]>;
    /** Model points of your entity, for particles. */
    locators?: Record<string, number[][]>;
    /** Overrides the species' `baseScale` (the mod's, by default). */
    baseScale?: number;
    /** Overrides the species' hitbox (the mod's, by default). */
    hitbox?: {
        width: number;
        height: number;
    };
    /**
     * Sound id of its cry, from your resource pack. Defaults to
     * `<addon>.pokemon.cry.<species>` (`myaddon.pokemon.cry.kartana`).
     */
    cry?: string;
}
/** Forms (and looks) for a Cobblemon Bedrock species. */
export interface SpeciesAddition {
    /** The Cobblemon Bedrock species: `cyndaquil`. */
    target: string;
    /**
     * API 34. Gives a body to a species Cobblemon Bedrock has no model for. From
     * then on it works everywhere with your entity. Ignored with a warning if
     * Cobblemon Bedrock has its own model for it (now or in a later version).
     */
    implement?: SpeciesImplementation;
    forms?: AddedForm[];
}
/** A spawn entry, using the mod's biome tags. */
export interface SpawnEntry {
    /**
     * One of your species, a Cobblemon Bedrock one with a `form` you added, or
     * one you `implement` (API 34). In an entry with `zone`, any Cobblemon
     * Bedrock species too.
     */
    species: string;
    /** A form of the same species, by its id (`alolan`). */
    form?: string;
    /**
     * Biome tag (`forest`, `beach`, `taiga`…). Optional in an entry with
     * `zone`: the zone already says where.
     */
    biome?: string;
    /**
     * Only inside these zones of yours (see `zones`): the Pokémon of a village.
     * Outside them the entry doesn't count. Needs Cobblemon Bedrock with API 2.
     */
    zone?: string | string[];
    biomeTag?: string;
    biomeAny?: string[];
    biomeAll?: string[];
    biomeNot?: string[];
    habitat?: "land" | "water" | "beach" | "riverbank" | "beach_water" | "seafloor";
    light?: "surface" | "cave" | "night" | "day";
    dimension?: "overworld" | "nether" | "end";
    weather?: "any" | "clear" | "rain";
    bucket?: "common" | "uncommon" | "rare" | "ultra-rare";
    entryWeight?: number;
    heightMin?: number;
    heightMax?: number;
    baseBlocks?: string[];
    nearbyBlocks?: string[];
}
export interface Spawns {
    entries: SpawnEntry[];
    /** Level range per species. */
    levels?: Record<string, {
        min: number;
        max: number;
    }>;
}
/** A variant's UI textures: paths in the add-on's resource pack. */
export interface SpriteSet {
    pc?: string;
    face?: string;
    dex?: string;
    portrait?: string;
    size?: string;
    /** Party panel portrait: a character from U+F000 to U+F8FF in the add-on's glyph page. */
    glyph?: string;
}
/**
 * A mega evolution. The mega itself is a form you register in the species'
 * `forms` (usually with `battleOnly: true`): its types and base stats are used
 * in battle, and its entity (`myaddon:species_<form>`) is the model shown
 * after mega evolving.
 */
export interface MegaDefinition {
    /**
     * One of your species (`myaddon:species`), or a Cobblemon Bedrock one
     * (`pikachu`) whose mega form you added with `additions`.
     */
    species: string;
    /** The form id of the mega: `mega`, `mega_x`… */
    form: string;
    /** Held item ids that trigger it (your mega stone). */
    stones: string[];
    /** Ability while mega evolved. Defaults to the form's first ability. */
    ability?: string;
    /**
     * API 4. Your own animation for this mega, overriding `megaAnimation`.
     * See {@link MegaAnimation}.
     */
    animation?: MegaAnimation;
}
/**
 * API 4. Your own mega evolution animation in battle.
 *
 * When the mega happens, Cobblemon Bedrock sends `mega_evolution` with
 * `phase: "start"`, stops moving the camera of everyone watching, and waits:
 * at `swapAtMs` it changes the Pokémon to its mega model (`phase: "swap"`), and
 * at `durationMs` it takes the camera back and the battle goes on
 * (`phase: "end"`). Cobblemon Bedrock plays no particles, sound or cry of its
 * own meanwhile: that's up to your animation.
 *
 * The timing is fixed when you register, on purpose: the battle never waits
 * for a message from your add-on, so it can't get stuck if your script fails.
 */
export interface MegaAnimation {
    /** How long the whole animation lasts, 1000–15000 ms. The battle waits this long. */
    durationMs: number;
    /** When the model changes to the mega one, from 0 to `durationMs`. */
    swapAtMs: number;
}
/**
 * API 5. The Tera types, in the order of the `cooblemon:tera_type` entity
 * property: index 0 here is property value 1 (`normal`), and so on up to
 * `stellar` (19). Property value 0 means not terastallized. This order never
 * changes.
 */
export declare const TERA_TYPES: readonly ["normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy", "stellar"];
export type TeraType = (typeof TERA_TYPES)[number];
/**
 * API 5. Your Terastallization animation in battle. Same rules as
 * {@link MegaAnimation}: 1000–15000 ms, fixed when you register, the battle
 * waits that long and gives you the camera of the players watching.
 *
 * At `swapAtMs` Cobblemon Bedrock sets the Pokémon's `cooblemon:tera_type`
 * property and the crystal look appears.
 */
export interface TeraAnimation {
    /** How long the whole animation lasts, 1000–15000 ms. */
    durationMs: number;
    /** When the crystal look appears, from 0 to `durationMs`. */
    swapAtMs: number;
}
/**
 * API 6. Your Dynamax animation in battle. Same rules as
 * {@link MegaAnimation}: 1000–15000 ms, fixed when you register, the battle
 * waits that long and gives you the camera of the players watching.
 *
 * At `swapAtMs` the Pokémon starts to grow (Cobblemon Bedrock does that, in
 * about 2 s); a Gigantamax one changes to its G-Max model first.
 */
export interface DynamaxAnimation {
    /** How long the whole animation lasts, 1000–15000 ms. */
    durationMs: number;
    /** When it starts to grow, from 0 to `durationMs`. */
    swapAtMs: number;
}
/**
 * API 12. Your Z-Move animation in battle: the scene before the Z-Move is
 * announced. Same rules as {@link MegaAnimation} (1000–15000 ms, fixed when
 * you register, the battle waits that long and gives you the camera of the
 * players watching), but nothing changes model: `chargeAtMs` only sends the
 * `charge` phase, where you would show the emblem.
 */
export interface ZMoveAnimation {
    /** How long the whole scene lasts, 1000–15000 ms. */
    durationMs: number;
    /** When the `charge` phase is sent, from 0 to `durationMs`. Default: `durationMs`. */
    chargeAtMs?: number;
}
/** API 12. A type Z-Crystal: held by a Pokémon, its moves of `type` become that type's Z-Move. */
export interface ZCrystalDefinition {
    /** Your item id (`myaddon:firium_z`). */
    item: string;
    /** `fire` → Inferno Overdrive. Status moves of that type become their Z version (stat boost). */
    type: string;
}
/**
 * API 12. A signature Z-Crystal: your item for one of the 17 exclusive Z-Moves
 * Cobblemon Bedrock already knows (`catastropika`, `10000000voltthunderbolt`,
 * `stokedsparksurfer`, `sinisterarrowraid`, `extremeevoboost`,
 * `maliciousmoonsault`, `oceanicoperetta`, `soulstealing7starstrike`,
 * `pulverizingpancake`, `genesissupernova`, `guardianofalola`,
 * `letsnuggleforever`, `clangoroussoulblaze`, `splinteredstormshards`,
 * `searingsunrazesmash`, `menacingmoonrazemaelstrom`, `lightthatburnsthesky`).
 * Power, type and effects come from the base; the species and the move it
 * comes from are the games' unless you change them.
 */
export interface ZSignatureDefinition {
    /** Your item id (`myaddon:pikanium_z`). */
    item: string;
    zMove: string;
    /** Who can use it. Default: the games' (`["pikachu"]`). */
    species?: string[];
    /** The move it upgrades. Default: the games' (`volttackle`). */
    fromMove?: string;
    /** A form the Pokémon must be in (`alolan` for Aloraichium Z). Default: the games'; `""` for any. */
    form?: string;
}
/**
 * API 24. How natural dark Pokémon work. Every field is optional; `{}` gives
 * the defaults.
 *
 * Cobblemon Bedrock rolls once for each wild Pokémon its spawners place: the
 * world spawner (herds too), fishing and Poké Snacks. Pokémon from `spawn`
 * are never rolled: your `dark` decides. A dark Pokémon keeps its herd,
 * `entryId`, alpha and shiny, and `wild_spawned` already carries
 * `pokemon.dark`.
 *
 * Whatever made it dark, a dark Pokémon is harder to catch
 * (`catchRateMultiplier`) and its friendship never rises (it can still drop;
 * a Friend Ball doesn't raise it either).
 */
export interface DarkPokemonOptions {
    /** 1 in `chance` for each wild Pokémon, 1–1,000,000. Default 2048. */
    chance?: number;
    /** How many IVs come out at 31, 0–6. Default 2. The same ones every time you look at it. */
    perfectIvs?: number;
    /**
     * Special groups that are never dark: `"legendary"`, `"mythical"`,
     * `"ultra_beast"`, `"paradox"`. Default
     * `["legendary", "mythical", "ultra_beast"]`. `[]` allows all.
     */
    exclude?: Array<"legendary" | "mythical" | "ultra_beast" | "paradox">;
    /** Multiplies the catch rate, above 0 and up to 1. Default 0.5. */
    catchRateMultiplier?: number;
    /**
     * API 25. Chance, 0–1, that a player's dark Pokémon uses another move in
     * battle instead of the chosen one. Default 0.25. It picks at random among
     * its other moves with PP that it could use; with none left, it obeys. Only
     * players' Pokémon (also in PvP and raids), never a trainer's or a wild
     * one. Moves it's already bound to (Encore, a charging move, a Choice item)
     * and Z-Moves are never swapped. Switching, items and running aren't
     * affected. Comes with the `dark_disobey` event.
     */
    disobeyChance?: number;
}
/** API 6. Blocks a player must be near to dynamax (your Power Spot). */
export interface DynamaxSpots {
    /** Your block ids. */
    blocks: string[];
    /** Blocks from the center of the battle, 1–12. Default 8. */
    radius?: number;
}
/**
 * API 6. A Gigantamax Pokémon. For one of your species, or a Cobblemon
 * Bedrock one whose form you added with `additions`.
 *
 * You don't need this to give a model to the 33 Gigantamax Pokémon Cobblemon
 * Bedrock already knows (Charizard, Pikachu…): add a form named `gmax` to
 * them with `additions` (`gmax_rapid` for Rapid Strike Urshifu) and it's
 * used. Use this to make another species Gigantamax, or to change the G-Max
 * move of one.
 */
export interface GigantamaxDefinition {
    /** `myaddon:voltrix`, or a Cobblemon Bedrock species. */
    species: string;
    /** The form with the G-Max model, usually `battleOnly: true`. */
    form: string;
    /** One of Cobblemon Bedrock's G-Max moves: `gmaxvoltcrash`, `gmaxwildfire`… Its effect comes with it. */
    move: string;
    /** Moves of this type become the G-Max move. Defaults to the type it has in the games. */
    moveType?: string;
}
/** Stat changes with Showdown's keys, from -6 to 6: `{ atk: 1, spe: -1 }`. */
export type Boosts = Partial<Record<"atk" | "def" | "spa" | "spd" | "spe" | "accuracy" | "evasion", number>>;
/**
 * A new move, **based on one of Cobblemon Bedrock's**: it copies all of its
 * data (target, flags, secondary effects…) and its animation, and changes
 * what you set here.
 *
 * Some moves also have behavior written in code for their id (Sucker Punch's
 * condition, Counter…); that part isn't copied. Base yours on moves whose
 * effect is data: damage, secondary effects, stat changes, draining, recoil,
 * healing, multi-hit.
 */
export interface MoveDefinition {
    /** Yours: `myaddon:surf_shock`. */
    id: string;
    /** The Cobblemon Bedrock move it copies: `surf`. */
    basedOn: string;
    /** Shown if your RP has no `move.<id>` lang key (and `move.<id>.desc` for its description). */
    name: string;
    type?: ElementalType;
    category?: "physical" | "special" | "status";
    /** 0–250. */
    power?: number;
    /** 0–100. */
    accuracy?: number;
    /** 1–64. */
    pp?: number;
    /** -7 to 5. */
    priority?: number;
    /** A secondary effect a Cobblemon Bedrock move uses (`paralyze`, `burn`, `flinch`…), or `null` for none. */
    effect?: string | null;
    /** 0–100: the chance of `effect`. */
    effectChance?: number;
    /** 0–1: the share of damage dealt that heals the user. */
    drainFraction?: number;
    /** 0–1: the share of damage dealt the user takes as recoil. */
    recoilFraction?: number;
    /** 0–1: the share of max HP it heals (status moves). */
    healFraction?: number;
    /** Extra critical-hit stages, 0–4. */
    critRatio?: number;
    /** Stat changes to the target, or `null` for none. */
    boosts?: Boosts | null;
    /** Stat changes to the user, or `null` for none. */
    selfBoosts?: Boosts | null;
    /** Hits per use: a number, or `[min, max]` (1–10), or `null` for one. */
    multiHit?: number | [number, number] | null;
    /** Showdown flags the engine checks: `contact`, `sound`, `punch`, `bite`… */
    flags?: string[];
}
/** Everything an add-on registers. */
export interface AddonDefinition {
    /** The add-on's namespace: that of its entities and species. */
    addon: string;
    version?: string;
    /** New moves, based on Cobblemon Bedrock's. Your species (and any form) can learn them. */
    moves?: MoveDefinition[];
    species?: Species[];
    /** Forms and looks for Cobblemon Bedrock species. */
    additions?: SpeciesAddition[];
    spawn?: Spawns;
    /**
     * Keyed by `species|form|shiny`: `"myaddon:species||0"`, `"myaddon:species|alolan|1"`.
     * For a form you added to a Cobblemon Bedrock species: `"cyndaquil|hisui_bias|0"`.
     * For a species you `implement` (API 34): `"kartana||0"`, `"kartana||1"`.
     */
    sprites?: Record<string, SpriteSet>;
    /** New evolutions for species that aren't the add-on's: `{ "pikachu": [ … ] }`. */
    evolutions?: Record<string, Evolution[]>;
    /** Mega evolutions for your species, or for Cobblemon Bedrock ones with a mega form you added. */
    megas?: MegaDefinition[];
    /**
     * Item ids that work as a Key Stone (held in the offhand) for your megas.
     * Cobblemon Bedrock doesn't provide one, so your add-on must.
     */
    megaAccessories?: string[];
    /**
     * API 26. Item ids, held in the offhand, that mega evolve **only dark
     * Pokémon** and need no Mega Stone. The Mega button shows for a dark
     * Pokémon of a species with a mega, with or without its stone: with its own
     * stone, that stone's form; without one, the first mega registered for the
     * species (Charizard: X). A Pokémon that isn't dark can't mega evolve with
     * these, even holding its stone. Your `megaAccessories` keep working as
     * always, also for dark Pokémon. One mega per battle either way.
     */
    darkMegaAccessories?: string[];
    /**
     * API 4. Your mega animation in battle (see {@link MegaAnimation}), for all
     * your `megas` that don't set their own `animation`. With
     * `appliesTo: "all"` it also plays for other add-ons' megas that bring no
     * animation; if several add-ons offer one, the first registered wins.
     */
    megaAnimation?: MegaAnimation & {
        appliesTo?: "own" | "all";
    };
    /**
     * API 5. Item ids that let a player terastallize, held in the offhand.
     * Cobblemon Bedrock keeps the battle side of Terastallization (Tera types,
     * STAB, Tera Blast, Ogerpon, Terapagos) but has no Tera Orb of its own:
     * **the Tera button only shows up if an add-on registers this**.
     */
    teraAccessories?: string[];
    /**
     * API 5. Your Terastallization animation in battle (see
     * {@link TeraAnimation}). Needs `teraAccessories`. If several add-ons
     * bring one, the first registered wins. Without any, Cobblemon Bedrock
     * plays a short one of its own (a close-up and the cry, about 2.5 s) and
     * still sends the `terastallization` events.
     */
    teraAnimation?: TeraAnimation;
    /**
     * API 6. Item ids that let a player dynamax, held in the offhand (a
     * Dynamax Band). Cobblemon Bedrock keeps the battle side of Dynamax and
     * Gigantamax (HP by Dynamax Level, three turns, Max Moves and G-Max moves
     * with their effects) and makes the Pokémon grow, but has no band, clouds
     * or sounds: **the Dynamax button only shows up if an add-on registers
     * this**.
     */
    dynamaxAccessories?: string[];
    /**
     * API 6. Where players can dynamax. If any add-on registers spots, a
     * player needs one of those blocks near the battle; if none does, they can
     * dynamax anywhere. Needs `dynamaxAccessories`.
     */
    dynamaxSpots?: DynamaxSpots;
    /**
     * API 6. Your Dynamax animation in battle (see {@link DynamaxAnimation}).
     * Needs `dynamaxAccessories`. If several add-ons bring one, the first
     * registered wins. Without any, Cobblemon Bedrock plays a short one of its
     * own (the growth, a close-up and the cry, about 3 s) and still sends the
     * `dynamax` events.
     */
    dynamaxAnimation?: DynamaxAnimation;
    /**
     * API 10. How tall, in blocks, every dynamaxed Pokémon stands, as in the
     * games: a Charmander and a Charizard end up the same height. Each one
     * grows by (this height ÷ its normal height), and at least ×2 so the
     * biggest ones grow too. From 2 to 30. If several add-ons set one, the
     * first registered wins. Without any, every Pokémon grows ×3.5.
     *
     * It applies to Cobblemon Bedrock's entities and to those made from the
     * kit's current templates (they have the `cooblemon:dmax_table` property).
     * An entity written by hand, such as a G-Max model, keeps using its own
     * `cooblemon:dynamax_grow_1`…`8` and `cooblemon:start_dynamax` events, if
     * it has them.
     */
    dynamaxHeight?: number;
    /**
     * API 12. Item ids that let a player use Z-Moves, held in the offhand (a
     * Z-Ring). Cobblemon Bedrock keeps the battle side of Z-Moves (Z power from
     * the move's power, status Z-Moves, the 17 exclusive ones and their
     * effects, one per battle) but has no ring, crystals or effects of its own:
     * **the Z button only shows up if an add-on registers this**, and a
     * Pokémon needs one of your crystals held.
     */
    zMoveAccessories?: string[];
    /** API 12. Your type Z-Crystals (see {@link ZCrystalDefinition}). Needs `zMoveAccessories`. */
    zCrystals?: ZCrystalDefinition[];
    /** API 12. Your signature Z-Crystals (see {@link ZSignatureDefinition}). Needs `zMoveAccessories`. */
    zSignatures?: ZSignatureDefinition[];
    /**
     * API 12. Your Z-Move scene in battle (see {@link ZMoveAnimation}). Needs
     * `zMoveAccessories`. If several add-ons bring one, the first registered
     * wins. Without any, Cobblemon Bedrock plays a short one (a blue flash,
     * about 1.7 s) and still sends the `zmove` events.
     */
    zMoveAnimation?: ZMoveAnimation;
    /** API 6. More Gigantamax Pokémon (see {@link GigantamaxDefinition}). Needs `dynamaxAccessories`. */
    gigantamax?: GigantamaxDefinition[];
    /**
     * API 24. Turns on natural dark Pokémon (see {@link DarkPokemonOptions}).
     * Without any add-on registering this, Cobblemon Bedrock's spawners never
     * make one; `dark: true` in `spawn` and `give` works either way. If several
     * add-ons register it, the first one wins.
     */
    darkPokemon?: DarkPokemonOptions;
    /** Items used on a party Pokémon: you get `item_used` and apply the effect. */
    partyItems?: PartyItemDefinition[];
    /**
     * NPCs: trainers, merchants, nurses or people who just talk. Keyed by
     * `"myaddon:name"`. Put them in the world with `spawnNpc` or `npcMarker`.
     * Needs Cobblemon Bedrock with API 2.
     */
    npcs?: Record<string, NpcDefinition>;
    /**
     * Spawn zones: places in the world, like your villages, with their own
     * Pokémon (spawn entries with `zone`). Keyed by `"myaddon:name"`. Mark where
     * each one is with `markZone` or `zoneMarker`. Needs Cobblemon Bedrock with
     * API 2.
     */
    zones?: Record<string, ZoneDefinition>;
    /**
     * Buttons in Cobblemon Bedrock's screens (the party summary and the PC).
     * They show up behind an "Add-ons" button; picking one sends `ui_button`.
     */
    buttons?: UiButtonDefinition[];
    /** What to do with Cobblemon Bedrock's reply. By default, it goes to the content log. */
    onAck?: (ack: Ack) => void;
}
/**
 * An item used on a party Pokémon, like Cobblemon's potions or vitamins.
 * Cobblemon Bedrock picks the Pokémon the same way as with its own items
 * (the one you're looking at, or the party selector) and sends `item_used`.
 */
export interface PartyItemDefinition {
    /** One of your items: `myaddon:super_potion`. */
    id: string;
    /** Spend `count` when used. Default `true`; with `false`, remove it yourself if you want to. */
    consume?: boolean;
    /**
     * API 8. How many it takes, counted across the whole inventory (50 Tera
     * Shards, say). With fewer, the player is told and nothing happens. Default 1.
     */
    count?: number;
    /** Only these species. Others show greyed out in the selector. */
    species?: string[];
    /** `true`: only fainted Pokémon (revives). `false`: only those that aren't. */
    fainted?: boolean;
    /** Only Pokémon missing HP (potions). */
    hurt?: boolean;
}
/** A screen of Cobblemon Bedrock that can show your buttons. */
export type UiScreen = "summary" | "pc";
/**
 * A button of yours in Cobblemon Bedrock's screens. Those screens can't be
 * edited from another pack, so yours go in a list: an "Add-ons" button shows
 * up when at least one of them fits the Pokémon on screen, and opens it.
 */
export interface UiButtonDefinition {
    /** `myaddon:rename`. It comes back in `ui_button`. */
    id: string;
    /** Where it shows up: the party summary, the PC (with a Pokémon picked), or both. */
    screen: UiScreen | UiScreen[];
    /** A key in your add-on's `.lang`. */
    label: string;
    /** A texture in your resource pack: `textures/myaddon/ui/rename`. */
    icon?: string;
    /** Only for these species. */
    species?: string[];
}
/** What an NPC does when you talk to it. */
export type NpcRole = "trainer" | "merchant" | "nurse" | "talker";
/** A button in an NPC's dialogue window. */
export type NpcOption = "battle" | "shop" | "heal" | "close";
/** A Pokémon in an NPC's team. Unknown species, items or moves are left out with a warning. */
export interface NpcPokemon {
    /** `milotic` (Cobblemon Bedrock species) or `myaddon:species`. */
    species: string;
    /** 1–100. Without it, the NPC's `level` (or one that adapts to the player). */
    level?: number;
    heldItem?: string;
    /** Up to four. Without them, the ones it learns by level. */
    moves?: string[];
    ability?: string;
    shiny?: boolean;
}
/**
 * A shop category: one page (or more, 12 offers each) in the shop. Prices are
 * in Cobblemon Bedrock's money (the player's wallet). Up to 16 categories
 * and 64 offers per shop.
 */
export interface NpcShopCategory {
    /** A language key from your `.lang`, or plain text. */
    name: string;
    offers: NpcShopOffer[];
}
export interface NpcShopOffer {
    item: string;
    price: number;
    /**
     * Units per in-game day, for all players together. Without it, it never
     * runs out.
     */
    stock?: number;
}
/**
 * Everything an NPC says. Every line is a **language key** from your add-on's
 * `.lang`; one is picked at random. Use `%s` in the text for the player's name.
 */
export interface NpcDialogue {
    /** When the player talks to it. With `greeting` or `options`, a window opens. */
    greeting?: string[];
    /** The window's buttons. Default: the one for its role, and "Goodbye". */
    options?: NpcOption[];
    /** Before a battle. */
    challenge?: string[];
    /** When the player wins. */
    victory?: string[];
    /** When the player loses. */
    defeat?: string[];
    /** When asked to battle again too soon. */
    cooldown?: string[];
    /** If the player has hit it recently: it won't talk. */
    hurt?: string[];
}
export interface NpcDefinition {
    /** Shown above its head and in messages. Plain text (a name doesn't get translated). */
    name: string;
    /** Default `"trainer"`. */
    role?: NpcRole;
    /**
     * A Cobblemon Bedrock trainer skin, by file name: `nurse-joy`, `shop_keeper`,
     * `shop_keeper_2`, `ace_trainer_abel_04a5`… Unknown: one for its role.
     */
    skin?: string;
    /** Only for `role: "trainer"`. Up to six. */
    team?: NpcPokemon[];
    /** Level for the whole team (each Pokémon's own `level` wins). Without any, it adapts to the player. */
    level?: number;
    /** How well it plays, 0 to 1. Without it, the one for its `battle.kind`. */
    skill?: number;
    battle?: {
        format?: "singles" | "doubles";
        /** `"request"` (default): talk to it to battle. `"sight"`: it challenges you when it sees you. */
        start?: "request" | "sight";
        /** `false`: once beaten, it never battles that player again. */
        rematch?: boolean;
        /** Seconds before a rematch. Default: five minutes. */
        cooldown?: number;
        /** Money it pays when beaten. Default: by its level and kind. */
        reward?: number | null;
        kind?: "standard" | "gym_leader" | "elite_four" | "champion";
        /** Items it can use in battle (up to three). */
        items?: string[];
    };
    /** Only for `role: "merchant"`. */
    shop?: NpcShopCategory[];
    dialogue?: NpcDialogue;
    /** Default `"still"`. */
    movement?: "still" | "free";
}
export interface SpawnNpcRequest {
    /** One of your NPCs: `"myaddon:nurse"`. */
    npc: string;
    /** Where. It looks up to two blocks higher for room to stand. */
    at: Place;
    /** Which way it faces, in degrees. */
    yaw?: number;
    /** Follows the NPC: it comes back in `battle_start`/`battle_end` as `npcTag`. */
    tag?: string;
}
/** Options for `npcMarker`. */
export interface NpcMarkerOptions {
    /** The block state with the NPC number. Default `"<addon>:npc"`. */
    state?: string;
    /**
     * A second state for more than 16 NPCs: the number is `group * 16 + npc`.
     * A Bedrock state holds 16 values at most.
     */
    groupState?: string;
    /** The `tag` for every NPC this marker spawns. */
    tag?: string;
}
/** Options for `pokemonMarker`. */
export interface PokemonMarkerOptions {
    /** The block state with the Pokémon number. Default `"<addon>:pokemon"`. */
    state?: string;
    /** A second state for more than 16 Pokémon, as in `npcMarker`. */
    groupState?: string;
}
/**
 * A spawn zone. Cobblemon Bedrock's spawner adds the zone's entries to the
 * spawn attempts that fall within `radius` of a marked center, the way a
 * Habitat block does in natural mode. A Habitat block that replaces spawns
 * still wins: the player placed it.
 */
export interface ZoneDefinition {
    /** Blocks from the center, sideways and up or down. 4 to 128, default 48. */
    radius?: number;
    /** Inside, only the zone's entries spawn (no world spawns). Default `false`. */
    replaceSpawns?: boolean;
}
/** Options for `zoneMarker`. */
export interface ZoneMarkerOptions {
    /** The block state with the zone number. Default `"<addon>:zone"`. */
    state?: string;
    /** A second state for more than 16 zones, as in `npcMarker`. */
    groupState?: string;
}
/** Cobblemon Bedrock's reply to a registration. */
export interface Ack {
    addon: string;
    api: number;
    ok: boolean;
    errors: string[];
    warnings: string[];
}
export interface PlayerRef {
    id: string;
    name: string;
}
/** A Pokémon in events: a summary, not the saved record. */
export interface PokemonSummary {
    uuid: string;
    species: string;
    form: string | null;
    level: number;
    shiny: boolean;
    gender: string | null;
    nickname: string | null;
    ball: string | null;
    /** The tag an add-on gave it with `spawn` or `give`, or `null`. */
    tag: string | null;
    /** API 5. Its Tera type: one of {@link TERA_TYPES}. Missing with an older Cobblemon Bedrock. */
    teraType?: TeraType;
    /** API 5. Whether it's terastallized right now, in a battle. */
    terastallized?: boolean;
    /** API 6. Dynamax Level, 0–10: how much its HP grows when it dynamaxes. */
    dynamaxLevel?: number;
    /** API 6. Whether it has the Gigantamax Factor. Without it, a Gigantamax species only dynamaxes. */
    gigantamaxFactor?: boolean;
    /** API 6. Whether it's dynamaxed right now, in a battle. */
    dynamaxed?: boolean;
    /** API 23. Whether it's a dark Pokémon. Missing with an older Cobblemon Bedrock. */
    dark?: boolean;
}
export type BattleKind = "wild" | "trainer" | "raid" | "pvp";
interface BattleInfo {
    api: number;
    kind: BattleKind;
    players: PlayerRef[];
    opponent?: PokemonSummary;
    raidTier?: number;
    trainerName?: string | null;
    /** Against one of your NPCs (or another add-on's): its id and `tag`. */
    npc?: string;
    npcTag?: string | null;
    /**
     * API 8, raids only. Which raid it is: with several players you get one
     * `battle_end` each, so group them by this. The final outcome is `raid_end`.
     */
    raidId?: number;
    /** API 8, raids only. The `tag` you gave the boss with `spawn`, or `null`. */
    bossTag?: string | null;
    /** API 16, raids only. The boss's Tera Type in a Tera raid (`terastallized`), or `null`. */
    teraType?: TeraType | null;
}
/** API 8. How one player did in a raid. */
export interface RaidPlayerResult {
    player: PlayerRef;
    /**
     * `won`: still standing when the boss fell. `fainted`: their Pokémon went
     * down (the raid may still have been won by the others). `left`:
     * disconnected, or their battle never started. API 16, `lost`: still
     * battling when the raid was lost some other way (time, `endRaid`).
     * API 22, `timeout`: they used up their `turnLimit` turns.
     */
    result: "won" | "fainted" | "left" | "lost" | "timeout";
    /** HP they took from the boss. */
    damage: number;
    /** Whether they caught the boss in the catch phase. */
    captured: boolean;
    /** API 32. The id of the rental Pokémon they battled with, or `null` if they used their party. */
    rental: string | null;
}
export interface CobblemonEvents {
    captured: {
        api: number;
        player: PlayerRef;
        pokemon: PokemonSummary;
        ball: string | null;
        source: "wild" | "battle" | "raid";
        destination: "party" | "pc";
    };
    battle_start: BattleInfo;
    battle_end: BattleInfo & {
        result: "win" | "loss" | "run" | "catch" | "aborted" | "ongoing";
    };
    level_up: {
        api: number;
        player: PlayerRef;
        from: number;
        pokemon: PokemonSummary;
    };
    evolved: {
        api: number;
        player: PlayerRef;
        from: string;
        pokemon: PokemonSummary;
    };
    released: {
        api: number;
        player: PlayerRef;
        pokemon: PokemonSummary;
        from: "pc" | "party";
    };
    starter_chosen: {
        api: number;
        player: PlayerRef;
        pokemon: PokemonSummary;
    };
    pokedex_registered: {
        api: number;
        player: PlayerRef;
        species: string;
        status: "seen" | "caught";
    };
    /**
     * One of your `partyItems` was used on a party Pokémon. Cobblemon Bedrock
     * already picked the Pokémon (and spent the item, unless `consume: false`):
     * apply the effect with `updatePokemon`.
     */
    /** `count` is API 8: how many it took (and spent, with `consume`). */
    item_used: {
        api: number;
        player: PlayerRef;
        item: string;
        count?: number;
        slot: number;
        pokemon: PartyPokemon;
    };
    /**
     * Something was bought in a merchant's shop. `npc` is your NPC's id, or
     * `null` for Cobblemon Bedrock's own merchants. `wallet` is what the
     * player has left.
     */
    /**
     * One of your `buttons` was picked. The screen is already closed. In the PC
     * the Pokémon may be in a box: `updatePokemon` only works on the party.
     */
    /**
     * API 3. A wild Pokémon was spawned by one of Cobblemon Bedrock's spawners.
     * `player` is the player it spawned around (world spawner) or the one
     * fishing, and `null` for a Poké Snack. Sent two ticks after it appears, once
     * its level and form are set.
     */
    wild_spawned: {
        api: number;
        player: PlayerRef | null;
        pokemon: WildPokemon;
    };
    /**
     * API 3. A player came across a wild Pokémon: a battle with it started, a
     * Poké Ball was thrown at it outside battle, or the Pokédex scanner
     * registered it. Sent **every time**, not only the first (that is
     * `pokedex_registered`): `pokemon.entryId` tells which spawn entry it was.
     */
    pokemon_encountered: {
        api: number;
        player: PlayerRef;
        via: EncounterVia;
        pokemon: WildPokemon;
    };
    /**
     * API 3. A player's fishing: `cast`, `approach` (a Pokémon or item starts
     * swimming to the bobber; Cobblenav closes its Fishingnav here), `bite`
     * (`pokemon` says which it is) and `end` (`outcome`: `pokemon`, `item`,
     * `nothing`, `escaped` or `cancelled`; `item` with an item).
     */
    /**
     * API 4. A mega evolution in battle that plays an add-on's animation (yours
     * or another's: check `animationAddon`). Three phases:
     *
     * - `start`: play your animation now. The Pokémon still has its normal model.
     * - `swap`: the model just changed to the mega one, at `swapAtMs`.
     *   `entityId` and `location` are those of the new entity.
     * - `end`: the battle goes on. With `interrupted: true` the battle ended
     *   midway (and the model may not have changed): stop your animation.
     *
     * `viewers` are the players watching the battle. For those with
     * `battleCamera: true`, Cobblemon Bedrock stops moving their camera from
     * `start` to `end` and sets its own again at `end`: **don't clear their
     * camera when you finish**, or they'll briefly see their normal view. Players
     * with `battleCamera: false` use the basic camera: clear yours on them.
     */
    mega_evolution: {
        api: number;
        phase: "start" | "swap" | "end";
        kind: BattleKind;
        /** The trainer whose Pokémon mega evolves. */
        player: PlayerRef | null;
        viewers: Array<PlayerRef & {
            battleCamera: boolean;
        }>;
        pokemon: PokemonSummary;
        /** The mega form id: `mega`, `mega_x`… */
        megaForm: string | null;
        /** API 26. The offhand item it mega evolved with: one of `megaAccessories` or `darkMegaAccessories`. */
        accessory?: string | null;
        /** The add-on whose animation plays. */
        animationAddon: string;
        /** The Pokémon's entity in battle, to find it with `world.getEntity`. */
        entityId: string | null;
        location: {
            x: number;
            y: number;
            z: number;
            dimension: string;
        } | null;
        durationMs: number;
        swapAtMs: number;
        /** Only on `end`. */
        interrupted?: boolean;
    };
    /**
     * API 5. Terastallization in battle. Four phases:
     *
     * - `start`: play your animation now (`animationAddon` says whose plays;
     *   `null` is Cobblemon Bedrock's short one).
     * - `swap`: at `swapAtMs`, Cobblemon Bedrock set `cooblemon:tera_type` on
     *   `entityId` and the crystal look is on.
     * - `end`: the battle goes on. `interrupted: true` if the battle ended midway.
     * - `lost`: the Pokémon is no longer terastallized. `reason` is
     *   `battle_end`, `fainted` or `recalled` (back to its Ball). Cobblemon
     *   Bedrock has already set `cooblemon:tera_type` and `cooblemon:tera_flash`
     *   to 0, and **the entity may be gone right after** (a recalled Pokémon,
     *   a trainer's puppet): use `location` for a shatter effect. The battle
     *   doesn't wait for it and the camera isn't yours.
     *
     * Camera rules for `start` to `end` are the same as in `mega_evolution`.
     * `cooblemon:tera_flash` (float 0–1) is yours: Cobblemon Bedrock only
     * resets it on `lost`.
     */
    terastallization: {
        api: number;
        phase: "start" | "swap" | "end" | "lost";
        kind: BattleKind | string;
        /** The trainer whose Pokémon terastallizes. */
        player: PlayerRef | null;
        /** Not on `lost`. */
        viewers?: Array<PlayerRef & {
            battleCamera: boolean;
        }>;
        pokemon: PokemonSummary;
        teraType: TeraType | null;
        /** Not on `lost`. `null`: Cobblemon Bedrock's short animation. */
        animationAddon?: string | null;
        entityId: string | null;
        location: {
            x: number;
            y: number;
            z: number;
            dimension: string;
        } | null;
        /** Not on `lost`. */
        durationMs?: number;
        swapAtMs?: number;
        /** Only on `end`. */
        interrupted?: boolean;
        /** Only on `lost`. */
        reason?: "battle_end" | "fainted" | "recalled";
    };
    /**
     * API 6. Dynamax and Gigantamax in battle. Four phases, as in
     * `terastallization`:
     *
     * - `start`: play your animation now (`animationAddon` says whose plays;
     *   `null` is Cobblemon Bedrock's short one).
     * - `swap`: at `swapAtMs`, the Pokémon starts to grow (about 2 s). With
     *   `gigantamax: true` it has already changed to its G-Max model:
     *   `entityId` is the new entity. Put your clouds on it now.
     * - `end`: the battle goes on. `interrupted: true` if the battle ended midway.
     * - `lost`: the Pokémon is no longer dynamaxed. `reason` is `turns_over`
     *   (it shrinks back now, in about 2 s), `battle_end`, `fainted` or
     *   `recalled`. **The entity may be gone right after**: use `location`.
     *
     * Camera rules for `start` to `end` are the same as in `mega_evolution`.
     */
    dynamax: {
        api: number;
        phase: "start" | "swap" | "end" | "lost";
        kind: BattleKind | string;
        /** API 21. The raid it happens in (`raidId` of `startRaid`), or `null` outside raids. */
        raidId?: number | null;
        /** The trainer whose Pokémon dynamaxes; `null` for an AI ally. */
        player: PlayerRef | null;
        /**
         * API 21. An AI ally of a raid (`RaidAlly.dynamax`), instead of `player`.
         * Its `start` and `end` come together (no animation, `viewers` empty),
         * and `lost` when it shrinks back.
         */
        ally?: {
            name: string;
        };
        /** Not on `lost`. */
        viewers?: Array<PlayerRef & {
            battleCamera: boolean;
        }>;
        pokemon: PokemonSummary;
        gigantamax: boolean;
        /** Not on `lost`. The G-Max form (`gmax`…), or `null` when it only dynamaxes. */
        gigantamaxForm?: string | null;
        /** Not on `lost`. `null`: Cobblemon Bedrock's short animation. */
        animationAddon?: string | null;
        /**
         * API 10. How tall it stands dynamaxed, in blocks: put your clouds and
         * camera there. `null` if unknown. On a Gigantamax `start` it is still the
         * model before the change; `swap` has the G-Max one.
         */
        height?: number | null;
        entityId: string | null;
        location: {
            x: number;
            y: number;
            z: number;
            dimension: string;
        } | null;
        /** Not on `lost`. */
        durationMs?: number;
        swapAtMs?: number;
        /** Only on `end`. */
        interrupted?: boolean;
        /** Only on `lost`. */
        reason?: "turns_over" | "battle_end" | "fainted" | "recalled";
    };
    /**
     * API 12. A Z-Move in battle, before it is announced. Three phases:
     *
     * - `start`: play your scene now (`animationAddon` says whose plays;
     *   `null` is Cobblemon Bedrock's short one, a blue flash).
     * - `charge`: at `chargeAtMs`, show the emblem or the burst.
     * - `end`: the move is announced and used right after. `interrupted: true`
     *   if the battle ended midway.
     *
     * `move` is the regular move and `zMove` what it becomes (the same id for a
     * status Z-Move, `zKind: "status"`). Camera rules are the same as in
     * `mega_evolution`.
     */
    zmove: {
        api: number;
        phase: "start" | "charge" | "end";
        kind: BattleKind | string;
        /** The trainer whose Pokémon uses it. */
        player: PlayerRef | null;
        viewers: Array<PlayerRef & {
            battleCamera: boolean;
        }>;
        pokemon: PokemonSummary;
        move: string;
        zMove: string | null;
        zKind: "type" | "signature" | "status" | null;
        type: string | null;
        /** The crystal it holds. */
        crystal: string | null;
        /** `null`: Cobblemon Bedrock's short scene. */
        animationAddon: string | null;
        entityId: string | null;
        location: {
            x: number;
            y: number;
            z: number;
            dimension: string;
        } | null;
        durationMs: number;
        chargeAtMs: number;
        /** Only on `end`. */
        interrupted?: boolean;
    };
    /**
     * API 8. A raid ended for everyone: after the catch phase, so `captured` is
     * final. Also sent for Cobblemon Bedrock's own raid dens (`source: "den"`).
     */
    raid_end: {
        api: number;
        raidId: number;
        source: "addon" | "den";
        /** The add-on that started it with `startRaid`, or `null` for a den. */
        addon: string | null;
        raidTier: number;
        /**
         * `failed`: every player fainted or left. API 16: `timeout`, the
         * `timeLimit` ran out (API 22: or nobody is battling and at least one
         * player used up their `turnLimit` turns); `aborted`, you ended it with
         * `endRaid(…, { result: "aborted" })`. `endRaid` with `"lost"` gives
         * `failed`.
         */
        result: "won" | "failed" | "timeout" | "aborted";
        boss: RaidBossRef;
        /** Same as `boss.tag`. */
        bossTag: string | null;
        players: RaidPlayerResult[];
        /** API 18. The AI allies, apart from the players. Empty without any. */
        allies: RaidAllyResult[];
    };
    /**
     * API 14. The shields of a raid boss (`shields` in `startRaid` or `spawn`'s
     * `raid`): sent once per change for the whole raid, not once per player,
     * when the hit lands.
     *
     * - `up`: they appear. The hit that makes them appear only sends this.
     * - `hit`: a hit took one (a Max Move, two) and some are left.
     * - `down`: none left, and always the last one. `reason` says why.
     *
     * Nothing is sent if the raid ends with shields up because every player
     * fainted or left: the boss entity is removed.
     */
    raid_shield: {
        api: number;
        phase: "up" | "hit" | "down";
        /** How many there were when they appeared. */
        count: number;
        /** How many are left: `count` on `up`, 0 on `down`. */
        remaining: number;
        /** Only on `down`: broken by hits, or the boss fainted with shields left. */
        reason?: "broken" | "fainted";
        /**
         * Who landed the hit. `null` on `up`, if the boss fainted without one
         * (poison…), or (API 18) if an AI ally landed it.
         */
        player: PlayerRef | null;
        /** The boss, the entity every player sees. */
        entityId: string | null;
        location: {
            x: number;
            y: number;
            z: number;
            dimension: string;
        } | null;
        raidId: number;
        source: "addon" | "den";
        addon: string | null;
        raidTier: number;
        boss: RaidBossRef;
        /** Same as `boss.tag`. */
        bossTag: string | null;
    };
    /**
     * API 16. Time left in a raid with `timeLimit`: every 10 seconds while
     * someone is battling, and right after each `faintPenalty`. The clock stops
     * during the catch phase. At 0 the raid is lost (`raid_end` with
     * `timeout`), after one last `raid_timer` with `timeLeft: 0`.
     */
    raid_timer: {
        api: number;
        raidId: number;
        addon: string | null;
        bossTag: string | null;
        /** Whole seconds. */
        timeLeft: number;
        /** Only after a faint: the seconds just taken off, and whose Pokémon it was. */
        penalty?: number;
        player?: PlayerRef;
        /** API 32. With `player`: the rental Pokémon that fainted, or `null` if it was from their party. */
        rental?: string | null;
        /** API 18. Instead of `player`, when it was an AI ally's Pokémon. */
        ally?: {
            name: string;
        };
    };
    /**
     * API 17. A player used the "Cheer" button in a raid with `cheers`. The
     * effect has already reached every player's battle.
     */
    raid_cheer: {
        api: number;
        raidId: number;
        addon: string | null;
        bossTag: string | null;
        player: PlayerRef;
        /** API 32. The rental Pokémon that player battles with, or `null`. */
        rental: string | null;
        cheer: "attack" | "defense" | "heal";
        /** Cheers that player has left. */
        remaining: number;
    };
    /**
     * API 22. A turn of one player's battle ended, in a raid with `turnLimit`.
     * Each player has their own turns: they battle on their own screen and at
     * their own pace. At `remaining: 0` that player is out of the raid.
     */
    raid_turn: {
        api: number;
        raidId: number;
        addon: string | null;
        bossTag: string | null;
        player: PlayerRef;
        /** API 32. The rental Pokémon that player battles with, or `null`. */
        rental: string | null;
        /** Turns that player has played, from 1. */
        turn: number;
        /** Turns that player has left. */
        remaining: number;
    };
    /**
     * API 25. A player's dark Pokémon didn't obey in battle and used another
     * move. The battle log already says so («Vulpix won't obey and uses
     * Tackle!»). See {@link DarkPokemonOptions.disobeyChance}.
     */
    dark_disobey: {
        api: number;
        /** Its trainer. */
        player: PlayerRef | null;
        pokemon: PokemonSummary;
        /** The move the player picked. */
        chosenMove: string;
        /** The move it used instead. */
        usedMove: string;
    };
    fishing: {
        api: number;
        player: PlayerRef;
        stage: "cast" | "approach" | "bite" | "end";
        rod: string | null;
        location?: {
            x: number;
            y: number;
            z: number;
        };
        pokemon?: boolean;
        outcome?: "pokemon" | "item" | "nothing" | "escaped" | "cancelled";
        item?: string;
    };
    ui_button: {
        api: number;
        player: PlayerRef;
        addon: string;
        button: string;
        screen: UiScreen;
        place: {
            kind: "party";
            slot: number;
        } | {
            kind: "pc";
            box: number;
            slot: number;
        };
        pokemon: PartyPokemon;
    };
    npc_purchase: {
        api: number;
        player: PlayerRef;
        npc: string | null;
        npcTag: string | null;
        merchant: string;
        item: string;
        price: number;
        category: string | null;
        wallet: number;
    };
}
/** A party Pokémon, with what you need to decide an item's effect. */
export interface PartyPokemon extends PokemonSummary {
    hp: number;
    maxHp: number;
    /** Status condition (`poison`, `paralysis`…), or `null`. */
    status: string | null;
}
/** API 28. A move with what a screen needs to draw it. */
export interface MoveInfo {
    id: string;
    nameKey: string;
    type: ElementalType;
    category: "physical" | "special" | "status";
    /** `null` for status moves. */
    power: number | null;
    /** `null` for moves that never miss. */
    accuracy: number | null;
    /** Its catalog PP, without PP Ups. */
    pp: number;
}
/** API 28. Everything about one Pokémon, from `pokemonDetails`. */
export interface PokemonDetails extends PokemonSummary {
    /** API 32: `{ kind: "rental" }` for a rental Pokémon (`rentalDetails`). */
    place: {
        kind: "party";
        slot: number;
    } | {
        kind: "pc";
        box: number;
        slot: number;
    } | {
        kind: "rental";
    };
    nature: string;
    natureKey: string;
    ability: string;
    abilityKey: string;
    abilityDescKey: string;
    /** Real stats, nature included. */
    stats: Stats;
    hp: {
        current: number;
        max: number;
    };
    ivs: Stats;
    evs: Stats;
    /** Its moves in order; `pp` and `maxPp` are this Pokémon's, PP Ups included. */
    moves: Array<MoveInfo & {
        maxPp: number;
    }>;
    heldItem: string | null;
    friendship: number;
    status: string | null;
    experience: number;
    /** 0 at level 100. */
    experienceToNextLevel: number;
    /** `null` for Pokémon saved before the base kept it. */
    originalTrainer: {
        name: string | null;
        id: string | null;
    } | null;
}
/** API 28. One entry of `learnableMoves`; `known` = it has it now. */
export type LearnableMove = MoveInfo & {
    known: boolean;
};
/** API 28. A move is in one list only, the first of these where it appears. */
export interface LearnableMoves {
    /** The ids of its moves now. */
    current: string[];
    /** Up to its level, for its species and form; `level` 0 = learnt on evolving. */
    levelUp: Array<LearnableMove & {
        level: number;
    }>;
    /** Known before and not in the four now. TMs taught wait here too. */
    benched: LearnableMove[];
    /** What it could learn, even if it never did. */
    tm: LearnableMove[];
    egg: LearnableMove[];
    tutor: LearnableMove[];
}
/** A player: their id, their name, or the `Player` object itself. */
export type PlayerLike = string | {
    id: string;
};
/** A point in the world. `dimension` defaults to the overworld. */
export interface Place {
    dimension?: "overworld" | "nether" | "the_end";
    x: number;
    y: number;
    z: number;
}
/**
 * A Pokémon to spawn or give. Only `species` is required: anything left out
 * is decided as usual (random IVs and nature, level-up moves, a level from the
 * species' spawn rules).
 */
export interface PokemonRequest {
    /** `articuno` (Cobblemon Bedrock species) or `myaddon:species`. */
    species: string;
    /** A form id (its aspect): `alolan`, `galarian`… */
    form?: string;
    /** 1–100. */
    level?: number;
    shiny?: boolean;
    alpha?: boolean;
    gender?: "male" | "female" | "genderless";
    nature?: string;
    /** Each 0–31. Stats left out keep their random roll. */
    ivs?: Partial<Stats>;
    /** Each 0–252, 510 in total. */
    evs?: Partial<Stats>;
    ability?: string;
    /** 1 to 4 move ids (Showdown ids, as in the mod). */
    moves?: string[];
    heldItem?: string;
    /** 0–255. */
    friendship?: number;
    nickname?: string;
    /** Up to 64 characters. It travels with the Pokémon and shows up in every event about it. */
    tag?: string;
    /**
     * API 16. Its Tera Type, for `spawn` and `give`. Ignored for Ogerpon and
     * Terapagos, whose Tera Type is fixed. A wild one keeps it when caught.
     */
    teraType?: TeraType;
    /**
     * API 23. A dark Pokémon: magenta eyes, and the `cooblemon:dark` entity
     * property for your own effects. It stays with the Pokémon when caught, in
     * the PC and when traded. An older base ignores it.
     */
    dark?: boolean;
    /**
     * API 31. Its Dynamax Level (0–10), as if it had eaten Dynamax Candy. With
     * `give` it's stored on the Pokémon whether it goes to the party or the PC;
     * with `spawn` the wild one keeps it when caught. On a raid boss with
     * `dynamax`, it also raises the boss's HP like a Dynamax does: ×1.5 at
     * level 0 up to ×2 at level 10, on top of the tier's HP and `hpMultiplier`.
     * An older base ignores it.
     */
    dynamaxLevel?: number;
    /**
     * API 31. The Gigantamax Factor, as if it had had Max Soup. Only for species
     * with a Gigantamax form: asking for it on another species fails. An older
     * base ignores it.
     */
    gigantamaxFactor?: boolean;
}
/**
 * Changes for `updatePokemon`. All optional; HP is **not** refilled by the
 * other fields (raising an EV doesn't heal).
 */
export interface PokemonUpdate {
    /** HP to restore, or `"full"`. Also revives a fainted Pokémon. */
    heal?: number | "full";
    /** Removes its status condition. */
    cure?: boolean;
    /**
     * Levels to gain, like a Rare Candy: new moves included. From Cobblemon
     * Bedrock 1.8.17 it doesn't evolve by itself: the player does it from the
     * summary, and `evolved` in the result is always `false`.
     */
    levels?: number;
    /** API 6. Dynamax Level, 0–10 (a Dynamax Candy adds 1). */
    dynamaxLevel?: number;
    /** API 6. The Gigantamax Factor (Max Soup). Only for Pokémon with a Gigantamax form. */
    gigantamaxFactor?: boolean;
    /**
     * API 7. The Tera Type (what 50 Tera Shards do). Rejected for Pokémon whose
     * Tera Type is fixed (Ogerpon, Terapagos) and when it already has that type,
     * so you can charge the shards only when the promise resolves.
     */
    teraType?: TeraType;
    nature?: string;
    /** Each 0–31. Stats left out don't change. */
    ivs?: Partial<Stats>;
    /** Each 0–252, 510 in total. Stats left out don't change. */
    evs?: Partial<Stats>;
    ability?: string;
    /** 1 to 4 move ids: they replace its moves. */
    moves?: string[];
    heldItem?: string;
    /** 0–255. */
    friendship?: number;
    nickname?: string;
    tag?: string;
    /** API 23. Makes it a dark Pokémon (`true`) or a normal one (`false`). */
    dark?: boolean;
}
/** A Pokémon for {@link SpawnRequest}: the usual fields, plus the ones only a wild one can have. */
export interface SpawnPokemon extends Omit<PokemonRequest, "shiny"> {
    /**
     * `true` / `false`, or (API 13) `"natural"`: rolled with the game's normal
     * odds, Iris Charm and battle chains included. `SpawnResult.shiny` tells you
     * how it came out. Without it, it is never shiny.
     */
    shiny?: boolean | "natural";
    /** `false` makes it impossible to catch (an event boss). */
    catchable?: boolean;
    /**
     * API 16. Its size, times its normal one (1–48), through the same 32-step
     * table as Dynamax, so it lands on the nearest step. Only the look: its
     * hitbox and stats don't change.
     */
    scale?: number;
    /**
     * API 13. Multiplies its HP in battle, 1–100. In a raid it applies on top of
     * the tier's own multiplier. If it's caught, it's stored with its normal HP.
     */
    hpMultiplier?: number;
    /**
     * API 13. How well it picks its moves, 0 to 1, with the same AI (and scale)
     * as your NPCs' `skill`. Without it, it picks at random like any wild Pokémon.
     */
    skill?: number;
}
export interface SpawnRequest {
    pokemon: SpawnPokemon;
    /** Where: an exact point… */
    at?: Place;
    /** …or two blocks next to a player. */
    nearPlayer?: PlayerLike;
    /** Start a battle with this player as soon as it spawns. */
    battle?: PlayerLike;
    /**
     * API 9. Makes it a Dynamax raid boss: the raid opens when a player throws
     * their Equipo Ball at it (or a battle with it starts any other way, such as
     * `battle` above), and the other players within 32 blocks who can battle
     * join, up to 4 in all, closest first. Until then no Poké Ball can catch it.
     */
    raid?: RaidOptions;
    /**
     * API 13. Entity id of a wild Pokémon: the new one joins its herd and follows
     * its leader. If that Pokémon has no herd yet, it starts one and leads it.
     * Both must be in the same dimension, within 20 blocks.
     */
    herd?: string;
}
export interface SpawnResult {
    /** The entity id, for `startBattle` or to find it later. */
    entityId: string;
    /** Whether the battle requested with `battle` started. */
    battle: boolean;
    /** API 13. Whether it is shiny (missing on an older base). */
    shiny?: boolean;
}
export interface GiveRequest {
    player: PlayerLike;
    /** `ball`: the Poké Ball it was "caught" in (`cooblemon:ultra_ball`…). */
    pokemon: PokemonRequest & {
        ball?: string;
    };
    /** `party` (default; the PC if the party is full) or `pc`. */
    destination?: "party" | "pc";
}
export interface GiveResult {
    destination: "party" | "pc";
    pokemon: PokemonSummary;
}
export interface NearbyRequest {
    /** Around a player… */
    player?: PlayerLike;
    /** …or around a point. */
    at?: Place;
    /** Blocks, 1–128 (1–64 before API 3). Default 16. */
    radius?: number;
}
/** Which of Cobblemon Bedrock's spawners put a wild Pokémon in the world. */
export type WildSpawnSource = "world" | "snack" | "fishing";
/** A wild Pokémon in the world, as `nearby` and `wild_spawned` report it. */
export interface WildPokemon {
    entityId: string;
    species: string;
    form: string | null;
    level: number;
    shiny: boolean;
    alpha: boolean;
    /** API 23. Whether it's a dark Pokémon. Missing with an older Cobblemon Bedrock. */
    dark?: boolean;
    /** API 29. Its gender. Missing with an older Cobblemon Bedrock. */
    gender?: "male" | "female" | "genderless";
    /**
     * API 30. Its ability id (`intimidate`), or `null` while it hasn't been
     * decided: a wild Pokémon gets one when a battle starts, a Poké Ball hits it
     * or `pokedexScan` scans it. Fished, baited and add-on Pokémon have one from
     * the start. Missing with an older Cobblemon Bedrock.
     */
    ability?: string | null;
    /** API 30. The language key of its ability's name (`cooblemon.ability.intimidate`), or `null`. */
    abilityKey?: string | null;
    /** API 30. Whether `ability` is its hidden ability, or `null` while it has none. */
    hiddenAbility?: boolean | null;
    tag: string | null;
    /**
     * API 3. Which spawner put it there, or `null` if none did: spawned by an
     * add-on with `spawn`, a raid boss, or one from before Cobblemon Bedrock 1.8.14.
     */
    source: WildSpawnSource | null;
    /**
     * API 3. The spawn entry it came from (`bulbasaur-1`, as in `spawnTable`),
     * or `null` when no spawner of Cobblemon Bedrock put it there (see `source`).
     * Fishing entries have ids too (`fishingTable`).
     */
    entryId: string | null;
    /** API 3. Its rarity bucket (`common`, `uncommon`…), or `null`. */
    bucket: string | null;
    /**
     * API 3. Pokémon of the same herd share this id (the entity id of the first
     * one that spawned); `null` when it isn't part of a herd.
     */
    herdId: string | null;
    dimension: "overworld" | "nether" | "the_end";
    location: {
        x: number;
        y: number;
        z: number;
    };
}
export interface NearbyPokemon extends WildPokemon {
    distance: number;
}
/**
 * Where to look for spawns: around a player, at a point, or what a Poké Snack
 * placed in the world attracts. `bucket` narrows the list to one rarity, which
 * keeps the answer small (a whole biome can have dozens of entries).
 */
export type SpawnTableRequest = ({
    player: PlayerLike;
    area?: boolean | {
        positions?: number;
    };
} & {
    bucket?: string;
}) | (({
    at: Place;
} | {
    snack: Place;
}) & {
    bucket?: string;
});
/** A range of levels. */
export interface LevelRange {
    min: number;
    max: number;
}
/** One Pokémon a herd can have (Cobblemon's `herdablePokemon`). */
export interface HerdMember {
    species: string;
    form: string | null;
    alpha: boolean;
    /** Spawns first, if it can. */
    leader: boolean;
    /** Can spawn after the leader. */
    follower: boolean;
    /** Its weight among the members that can spawn next. */
    weight: number;
    /** At most this many in one herd. */
    maxTimes: number;
    /** Its level is the herd's, clamped to this… */
    levels?: LevelRange;
    /** …then moved at random by this much. */
    levelOffset?: LevelRange;
    /** It only joins when the herd's level is in this range. */
    herdLevels?: LevelRange;
    heldItem?: string;
}
/**
 * A herd (Cobblemon's `pokemon-herd` entries). It competes in the draw as one
 * spawn, with the entry's weight. When it wins, one level is rolled for the
 * whole herd and members are picked one by one until `maxSize`: first a
 * leader, if any can spawn, then followers by weight.
 */
export interface HerdInfo {
    maxSize: number;
    /** The herd's level range; each member adjusts it (see `HerdMember`). */
    levels: LevelRange;
    members: HerdMember[];
}
/** One thing that can spawn, as Cobblemon Bedrock's spawner sees it. */
export interface SpawnTableEntry {
    /**
     * Stable id of the entry (`bulbasaur-1`), the same in every world and
     * version. Several entries can share a species. `wild_spawned` and `nearby`
     * report it, so you can tell which entries a player has seen.
     */
    id: string;
    species: string;
    form: string | null;
    bucket: string;
    /** Its weight in the draw of its bucket, with the multipliers that apply there and then. */
    weight: number;
    /** The entry's weight without multipliers. */
    baseWeight: number;
    /** Chance within its bucket, 0–1. Multiply by the bucket's chance for the overall one. */
    chance: number;
    /** For a herd, the herd's levels. */
    levels: {
        min: number;
        max: number;
    } | null;
    /** The face of the entry is an alpha (the leader of an alpha herd). */
    alpha: boolean;
    /**
     * The herd, when the entry is one; `null` otherwise. `species` and `form`
     * are then only its face: the leader, or the member with the most weight.
     */
    herd: HerdInfo | null;
    /** Conditions as Cobblemon Bedrock stores them (converted from Cobblemon's). */
    conditions: {
        biome: string;
        light: "surface" | "cave" | "day" | "night";
        dimension: "overworld" | "nether" | "end";
        habitat: string;
        weather: "any" | "clear" | "rain";
        minY?: number;
        maxY?: number;
        baseBlocks?: string[];
        nearbyBlocks?: string[];
        zones?: string[];
        /** Moon phases it needs (0 = full moon … 4 = new moon), as in Cobblemon. */
        moonPhases?: number[];
        /** A finer time range than `light`: `dusk`, `twilight`, `dawn`… (Cobblemon's `TimeRange`). */
        timeRange?: string;
        /** Only during a thunderstorm. */
        thunder?: boolean;
        /** Only from a Poké Snack (`true`), or never from one (`false`). */
        pokeSnack?: boolean;
        /** Only in slime chunks (Bedrock's, which is where this game's slimes spawn). */
        slimeChunk?: boolean;
        /** Coordinate limits (Shellos' east sea form needs `minX: 0`). */
        coords?: {
            minX?: number;
            maxX?: number;
            minZ?: number;
            maxZ?: number;
        };
    };
    /**
     * Cobblemon's weight multipliers: when everything in `when` holds, the weight
     * is multiplied by `multiplier`; several stack. `weight` already has the
     * ones that apply where you asked.
     */
    weightMultipliers?: Array<{
        multiplier: number;
        when: {
            time?: string;
            rain?: boolean;
            thunder?: boolean;
            moon?: number[];
            minLight?: number;
            biomes?: string[];
            snack?: boolean;
            nearby?: string[];
        };
    }>;
    /**
     * With `area`: in how many of the sampled places it can spawn. `weight` is
     * then the highest it had in any of them (Cobblemon's `highestWeight`).
     */
    positions?: number;
    /**
     * Where it falls: the place it can spawn (with `area`, the first sampled
     * place where it fits). Enough to pick a platform the way Cobblenav does.
     */
    place: SpawnPlace;
}
/** The place a spawn entry falls in. See `SpawnTableEntry.place`. */
export interface SpawnPlace {
    /** Bedrock biome id (`minecraft:savanna`), or `null` if unknown. */
    biome: string | null;
    /** Cobblemon's biome tags for that biome (`cobblemon:is_arid`, `cobblemon:is_overworld`…). */
    biomeTags: string[];
    /** Cobblemon's spawnable position type: `grounded`, `submerged`, `surface` or `seafloor`. */
    positionType: string;
    /** Fluid the entry needs (`water`, `lava`), or `null`. */
    fluid: string | null;
}
export interface SpawnTableResult {
    at: {
        dimension: string;
        x: number;
        y: number;
        z: number;
    };
    biome: string | null;
    isDay: boolean;
    /**
     * The chance of each bucket being drawn (0–1). Cobblemon draws the bucket
     * first, then an entry within it: a bucket can have a chance and no entries
     * here, and then that attempt spawns nothing.
     */
    buckets: Array<{
        bucket: string;
        chance: number;
    }>;
    /** Sorted from most to least likely. */
    entries: SpawnTableEntry[];
    /**
     * With `area`: how many places were sampled around the player and their
     * biomes. Chances are then the average over those places, which is what the
     * spawner does when it picks places at random.
     */
    area?: {
        positions: number;
        biomes: string[];
    };
}
/**
 * One spawn entry with Cobblemon's own conditions, merged with its presets as
 * Cobblemon does. This is what Cobblenav's detail view shows. Field names and
 * values are Cobblemon's (Java ids and tags); `blocks` in the result
 * translates the block ones to Bedrock.
 */
export interface SpawnDetail {
    id: string;
    /** Cobblemon's spawn type. */
    type: "pokemon" | "pokemon-herd";
    /**
     * Cobblemon's Pokémon properties (`vulpix region_bias=alola`). For a herd,
     * its face: the leader, or the member with the most weight.
     */
    pokemon: string;
    /** `grounded`, `submerged`, `surface`, `seafloor` or `fishing`. */
    positionType: string;
    bucket: string;
    weight: number;
    percentage?: number;
    /** As Cobblemon writes it: `"5-30"`. */
    level?: string;
    presets?: string[];
    /**
     * Cobblemon's conditions: `biomes`, `minSkyLight`/`maxSkyLight`,
     * `minLight`/`maxLight`, `canSeeSky`, `minY`/`maxY`, `minX`…`maxZ`,
     * `timeRange`, `isRaining`, `isThundering`, `moonPhase`, `isSlimeChunk`,
     * `structures`, `neededBaseBlocks`, `neededNearbyBlocks`, `fluid`,
     * `isPokeSnack`, `minLureLevel`…
     */
    conditions: Array<Record<string, unknown>>;
    /** Conditions that must **not** hold. */
    anticonditions?: Array<Record<string, unknown>>;
    /** Cobblemon's raw weight multipliers (`spawnTable` gives them converted). */
    weightMultipliers?: Array<Record<string, unknown>>;
    /** Cobblemon's drop table, when the entry has its own. */
    drops?: unknown;
    /** The herd's members and rules, when `type` is `pokemon-herd`; else `null`. */
    herd: HerdInfo | null;
}
export interface SpawnDetailResult {
    details: SpawnDetail[];
    /** Each block or block tag the details mention, as Bedrock block ids. */
    blocks: Record<string, string[]>;
    /**
     * Icon and name of every Bedrock block id in `blocks`, to draw them as
     * Cobblenav does. Same as `itemInfo` gives.
     */
    blockInfo: Record<string, {
        icon: string | null;
        nameKey: string;
    }>;
    /**
     * The ones in `blocks` that are incomplete: they include Java vanilla tags
     * (`#minecraft:dirt`) or blocks that don't exist in Bedrock. Cobblemon's
     * `#cobblemon:natural` (any natural ground) is one; Cobblenav hides it by
     * default.
     */
    partialBlocks: string[];
    /** Ids with no detail (entries Cobblemon Bedrock added by hand). */
    unknown: string[];
}
/** How a player came across a wild Pokémon. */
export type EncounterVia = "battle" | "capture" | "scan";
/**
 * Where a player's fishing is: not fishing, waiting for a bite, a Pokémon
 * swimming to the bobber (`approach`, Cobblemon's fish travel), or bitten.
 */
export type FishingStage = "idle" | "waiting" | "approach" | "bitten";
/** One thing that can bite, as Cobblemon Bedrock's fishing draws it. */
export interface FishingTableEntry {
    /** Stable id of the entry (`magikarp-1`), as in `spawnTable` and `spawnDetail`. */
    id: string;
    species: string;
    form: string | null;
    /** Magikarp Jump pattern (`skelly`, `calico-orange-white`…), or `null`. */
    magikarpJump: string | null;
    bucket: string;
    /** Its weight with every multiplier: lure, time, biome, the bait's bias. */
    weight: number;
    baseWeight: number;
    /** Chance within its bucket, 0–1. */
    chance: number;
    levels: {
        min: number;
        max: number;
    } | null;
    conditions: {
        biome: string;
        light: "surface" | "cave" | "day" | "night";
        dimension: "overworld" | "nether" | "end";
        weather: "any" | "clear" | "rain";
        minLureLevel?: number;
        maxLureLevel?: number;
        /** It stops biting from this Lure level up. */
        belowLureLevel?: number;
        /** Only in slime chunks (`true`) or only outside them (`false`). */
        slimeChunk?: boolean;
        /** Only with this rod (`cooblemon:love_rod`). */
        rod?: string;
        /** Only with this bait on the rod. */
        bait?: string;
    };
    lureMultipliers?: Array<{
        multiplier: number;
        minLureLevel: number;
        maxLureLevel?: number;
    }>;
    weightMultipliers?: SpawnTableEntry["weightMultipliers"];
}
export interface FishingTableResult {
    stage: FishingStage;
    /**
     * The rod: the cast one while fishing, otherwise the one in hand or the first
     * in the inventory. `null` without one (the table then assumes no rod).
     */
    rod: {
        id: string;
        ball: string | null;
        lineColor: string | null;
        /** Texture path of the rod, and its lang key. */
        icon: string | null;
        nameKey: string;
        /** Texture path and lang key of its Poké Ball, as Fishingnav draws it. */
        ballIcon: string | null;
        ballNameKey: string | null;
    } | null;
    bait: {
        item: string;
        count: number;
        seasonings: string[];
        icon: string | null;
        nameKey: string;
    } | null;
    lureLevel: number;
    luckLevel: number;
    /**
     * Chance that a bite is a Pokémon rather than an item (0–1). The overall
     * chance of an entry is `pokemonChance × bucket chance × entry chance`.
     */
    pokemonChance: number;
    /** The bobber while fishing; otherwise the water the player looks at, or where they stand. */
    at: {
        dimension: string;
        x: number;
        y: number;
        z: number;
    };
    biome: string | null;
    /** Already tilted by the bait and Luck of the Sea, among the buckets present here. */
    buckets: Array<{
        bucket: string;
        chance: number;
    }>;
    entries: FishingTableEntry[];
}
/** API 5. What `battleGimmicks` answers. Only `inBattle` when not in a battle. */
export interface BattleGimmicks {
    inBattle: boolean;
    megaUsed?: boolean;
    dynamaxUsed?: boolean;
    teraUsed?: boolean;
    zUsed?: boolean;
    canMegaEvolve?: boolean;
    canTerastallize?: boolean;
    /** Whether the Pokémon in battle is terastallized, and to which type. */
    terastallized?: boolean;
    teraType?: TeraType | null;
    /** API 6. Whether it can dynamax now (band in the offhand, near a spot if any add-on requires one). */
    canDynamax?: boolean;
    /** API 6. Whether it's dynamaxed, Gigantamax, and how many turns are left. */
    dynamaxed?: boolean;
    gigantamax?: boolean;
    dynamaxTurnsLeft?: number;
    /**
     * API 8. While dynamaxed, what each move button turns into (empty
     * otherwise): Max Guard for status moves, the G-Max Move when it applies.
     * `pp` and `maxPp` are the regular move's, which is the one spent.
     */
    maxMoves?: MaxMoveSlot[];
    /** API 12. Whether it can use a Z-Move now (ring in the offhand, a crystal held, a matching move). */
    canZMove?: boolean;
    /**
     * API 12. What each move button would become with the Z button on, only for
     * the moves its crystal upgrades (empty while dynamaxed). Cobblemon
     * Bedrock's battle menu already shows these names; use them if you draw
     * your own.
     */
    zMoves?: ZMoveSlot[];
    pokemon?: PokemonSummary;
}
/** API 12. One move button with the Z button on (`battleGimmicks`). */
export interface ZMoveSlot {
    /** The regular move. */
    move: string;
    /** The Z-Move used instead: `infernooverdrive`, `catastropika`… The same id for a status Z-Move. */
    zMove: string;
    kind: "type" | "signature" | "status";
    type: string;
    category: "physical" | "special" | "status";
    power: number;
    pp: number;
}
/** One move button while dynamaxed (`battleGimmicks`). */
export interface MaxMoveSlot {
    /** The regular move. */
    move: string;
    /** The Max Move or G-Max Move used instead: `maxflare`, `maxguard`, `gmaxwildfire`… */
    maxMove: string;
    type: string;
    category: "physical" | "special" | "status";
    power: number;
    pp: number;
    maxPp: number;
}
/** How to draw and name an item or block (`itemInfo`). */
export interface ItemInfo {
    id: string;
    /** `item` when it exists as an item, `block` when it's only a block. */
    kind: "item" | "block";
    /** Lang key of its name (`item.cooblemon:poke_ball`, `tile.farmland.name`): use it with `translate`. */
    nameKey: string;
    /**
     * Texture path to draw it (`textures/items/poke_ball`), usable as-is in
     * your UI. Blocks without a flat item drawing give one face of the block;
     * grass, leaves and water are stored grey and tinted by the game.
     */
    icon: string | null;
}
/**
 * What you show on the HUD through `hud`. Cobblemon Bedrock adds it to its own
 * HUD title, so your resource pack reads it the way its party panel does.
 */
export interface HudContent {
    /**
     * Names (a-z, 0-9, `_ . -`, up to 32 characters; up to 64 of them). Each
     * one is in the HUD title as `|<addon>:<name>|`: your JSON UI shows a
     * control when the title contains it.
     */
    marks?: string[];
    /**
     * Up to 12 lines of text (strings or raw text with `translate`; no `|`).
     * They are the first rows of the HUD title, from row `firstRow` (0) on:
     * show the title shifted inside a clipping panel so only your line is seen.
     */
    lines?: Array<string | RawMessage>;
}
/** Texture paths you can use as-is in your UI: resource pack textures are shared. */
export interface SpriteInfo {
    species: string;
    form: string | null;
    shiny: boolean;
    /** The PC sprite, or `null` if there is none. */
    sprite: string | null;
    /** The small face icon, or `null`. */
    face: string | null;
}
export interface PokedexResult {
    seen: number;
    caught: number;
    total: number;
    entries: Array<{
        species: string;
        status: "seen" | "caught";
        /**
         * API 3. Per form, like Cobblemon's Pokédex (`null` is the base form):
         * whether it was caught, and which genders and shiny states were seen.
         * Empty when only the species is known (registered before 1.8.14 or by
         * species name).
         */
        forms: Array<{
            form: string | null;
            status: "seen" | "caught";
            genders: Array<"male" | "female" | "genderless">;
            shinies: Array<"normal" | "shiny">;
        }>;
    }>;
}
export interface SpeciesInfo {
    id: string;
    name: string;
    nationalPokedexNumber: number;
    primaryType: ElementalType;
    secondaryType: ElementalType | null;
    baseStats: Stats;
    abilities: string[];
    hiddenAbility: string | null;
    catchRate: number;
    /** API 3. Cobblemon's labels (`gen1`, `starter`, `legendary`…). */
    labels: string[];
    /** API 3. The EVs it gives when defeated. */
    evYield: Stats | null;
    forms: string[];
    /** The add-on that registered it, or `null` for Cobblemon Bedrock's own. */
    addon: string | null;
    entity: string;
}
/** API 29. One form in `pokedexIndex`. Battle-only forms (Mega, Gigantamax…) are left out, as in Cobblemon's Pokédex. */
export interface PokedexIndexForm {
    /** The id `species`, `nearby` and `pokedex` use for this form (`alolan`, `galarian`…). */
    form: string;
    /** Lang key of the form's name (`cooblemon.ui.pokedex.info.form.meowth-alola` → "Alolan Form"). */
    nameKey: string;
}
/** API 29. One species in `pokedexIndex`. */
export interface PokedexIndexEntry {
    species: string;
    /** National Pokédex number. */
    number: number;
    /** Lang key of the species name (`entity.cooblemon:bulbasaur.name`). */
    nameKey: string;
    /** The add-on that registered it, or `null` for Cobblemon Bedrock's own. */
    addon: string | null;
    /**
     * Library 1.33.1. `false` for species Cobblemon Bedrock lists but can't
     * spawn or give yet (no model of its own). They count in `pokedex`'s
     * `total`, so the list has no gaps; show them as unknown.
     */
    available?: boolean;
    /** Only the alternate forms: the base form is always there and has no entry. */
    forms: PokedexIndexForm[];
}
/**
 * API 29. A page of the full Pokédex. Ordered by national number, with
 * add-on species at the end in the order they were registered. `next` is the
 * `offset` of the next page, or `null` on the last one.
 */
export interface PokedexIndexResult {
    total: number;
    offset: number;
    next: number | null;
    entries: PokedexIndexEntry[];
}
/** API 29. One way to evolve, as in Cobblemon's species data. */
export interface PokedexEvolution {
    /** The species it becomes. */
    species: string;
    /** The form it becomes, or `null` for the base form. */
    form: string | null;
    /**
     * Cobblemon's evolution variant: `level_up`, `item_interact` (use an item
     * on it), `trade`, `block_click`…
     */
    method: string;
    /** For `item_interact` and `block_click`, the item or block (`cobblemon:water_stone`); otherwise `null`. */
    item: string | null;
    /**
     * Cobblemon's requirements, untouched (`{ variant: "level", minLevel: 16 }`,
     * `{ variant: "friendship", amount: 160 }`, `{ variant: "time_range", range: "night" }`…).
     */
    requirements: Array<{
        variant: string;
    } & Record<string, unknown>>;
}
/**
 * API 29. What a Pokédex page shows for one species or form. There is no
 * category ("Seed Pokémon"): Cobblemon has no such text.
 */
export interface PokedexEntryInfo {
    species: string;
    /** Library 1.33.1. Same as in `pokedexIndex`. */
    available?: boolean;
    /** The form asked for, or `null` for the base form. */
    form: string | null;
    number: number;
    nameKey: string;
    /** Lang key of the form's name, or `null` for the base form. */
    formNameKey: string | null;
    /**
     * Lang key of the Pokédex text, the form's own when it has one
     * (`cooblemon.species.meowth-galar.desc`). `null` for add-on species, which
     * have no lang key: use `description`.
     */
    descKey: string | null;
    /** The text itself, for add-on species. `null` for Cobblemon Bedrock's own: use `descKey`. */
    description: string | null;
    primaryType: ElementalType;
    secondaryType: ElementalType | null;
    /** Height in metres, of the form when it has its own. `null` if unknown. */
    height: number | null;
    /** Weight in kilograms, of the form when it has its own. `null` if unknown. */
    weight: number | null;
    /** Chance of being male, 0–1. `null` when it's genderless (`genderless` is then `true`). */
    maleRatio: number | null;
    genderless: boolean;
    /** The species it evolves from, or `null`. */
    preEvolution: string | null;
    evolutions: PokedexEvolution[];
}
/** API 29. What `pokedexScan` registered. */
export interface PokedexScanResult {
    species: string;
    form: string | null;
    gender: "male" | "female" | "genderless";
    shiny: boolean;
    level: number;
    /** `true` the first time this player registers the species (the same moment `pokedex_registered` fires). */
    newlySeen: boolean;
    /** The wild Pokémon, as `nearby` describes it. */
    pokemon: WildPokemon;
}
/** The raid boss in raid events. */
export interface RaidBossRef {
    species: string;
    form: string | null;
    level: number;
    tag: string | null;
    /** API 16. Whether it fights terastallized (`terastallized`). */
    terastallized?: boolean;
    /** API 16. Its Tera Type in a Tera raid, or `null`. */
    teraType?: TeraType | null;
}
/** API 8. How a Dynamax raid plays, for `startRaid` and (API 9) `spawn`'s `raid`. */
export interface RaidOptions {
    /**
     * Star level. Multiplies the boss's HP: ×5, ×5, ×8, ×12, ×20, and (API 16)
     * ×25 for 6 and ×30 for 7. It also picks the den loot (`loot`) and the
     * least number of perfect IVs of the caught Pokémon (0 to 6). The level
     * still comes from `spawn`.
     */
    raidTier: number;
    /** Dynamaxed for the whole battle, with no turn limit. Default `true`. */
    dynamax?: boolean;
    /**
     * API 9. Play the Dynamax animation when the battle starts. Set `false` if
     * the boss should look dynamaxed before the battle. Default `true`.
     *
     * API 10: with `false` in `spawn`'s `raid`, Cobblemon Bedrock makes the boss
     * giant itself when it spawns, at the same size it has in battle. Don't
     * scale it from your add-on: you would undo that size.
     */
    animation?: boolean;
    /**
     * Shields that go up once, when the boss drops below `atHpPercent` of its
     * HP (default 50). While any are left, its Defense and Sp. Def are ×1.5;
     * each hit breaks one, a Max Move two. `count`: 1–8.
     */
    shields?: {
        count: number;
        atHpPercent?: number;
        /**
         * API 15. How much of the damage the boss takes while any shield is left,
         * 0–1. Default 1. Applied to the final damage, on top of the ×1.5.
         */
        damageTaken?: number;
        /**
         * API 16. Like `damageTaken`, for a player whose Pokémon is terastallized.
         * Default: `damageTaken`.
         */
        damageTakenTerastallized?: number;
        /**
         * API 15. The boss can't faint until its shields are broken: the hit that
         * makes them appear leaves it at `atHpPercent`, and while any are left
         * nothing takes it below 1 HP. Default `false`.
         */
        guard?: boolean;
    };
    /** A catch phase for every player when the boss falls. Default `true`. */
    capture?: boolean;
    /** Chance of that catch, 0–1. Default 1. */
    catchRate?: number;
    /** Also give Cobblemon Bedrock's raid den loot for the tier. Default `false`. */
    loot?: boolean;
    /**
     * API 11. The least distance, in blocks (2–32), from the boss to each
     * player's Pokémon. The boss always stays where you spawned it; each
     * player's Pokémon stands this far from it, or farther if their sizes need
     * more room (a dynamaxed Pokémon steps back). Default: worked out from both
     * Pokémon's sizes.
     */
    stationDistance?: number;
    /**
     * API 16. A Tera raid: the boss fights terastallized from the first turn,
     * with its Tera Type (`pokemon.teraType` in `spawn`, or its species'
     * default). Needs `dynamax: false`. It shows the crystal (`cooblemon:tera_type`)
     * while waiting and in battle, with no animation, and the caught Pokémon
     * keeps that Tera Type. Default `false`.
     */
    terastallized?: boolean;
    /**
     * API 16. Seconds to win it, 10–3600. It counts only while someone is
     * battling; at 0 the raid is lost. See the `raid_timer` event.
     */
    timeLimit?: number;
    /**
     * API 16. Seconds taken off `timeLimit` each time a player's Pokémon
     * faints (0–600), or `"level"`: that Pokémon's level in seconds.
     */
    faintPenalty?: number | "level";
    /**
     * API 17. A player's Pokémon that faints comes back with full HP instead of
     * leaving the raid: after 5 seconds, 10 the second time, 15 the third…
     * Meanwhile that player's battle waits: they don't pick a move and the boss
     * doesn't attack them. The raid is then lost only by time (`timeLimit`),
     * `endRaid`, or when every player leaves. `faintPenalty` still applies.
     * Default `false`.
     */
    revive?: boolean;
    /**
     * API 17. A "Cheer" button in the battle menu, in place of "Switch" (you
     * can't switch in a raid). Each cheer reaches every player in the raid and
     * uses up the turn of whoever cheers:
     *
     * - `attack`: Attack and Sp. Atk ×1.5 for 3 turns.
     * - `defense`: Defense and Sp. Def ×1.5 for 3 turns.
     * - `heal`: heals half of their max HP and cures their status condition.
     *
     * Turns are counted in each player's own battle. A fainted Pokémon waiting
     * to come back gets nothing. See the `raid_cheer` event. Default `false`.
     */
    cheers?: boolean;
    /** API 17. Cheers per player, 1–10. Needs `cheers`. Default 3. */
    cheerCount?: number;
    /**
     * API 18. Up to 3 AI allies. Each one takes a place in the group of 4, so
     * with 2 allies at most 2 players join. See {@link RaidAlly}.
     */
    allies?: RaidAlly[];
    /**
     * API 19. Each player's Tera Orb starts empty and charges with this many
     * damaging moves that hit the boss (1–10). Until then there's no
     * Terastallize button; when it fills, their battle log says so. Players
     * still need a Tera Orb, and still terastallize once per battle: a Pokémon
     * that comes back with `revive` doesn't do it again. Without it, they can
     * terastallize from the first turn, as in any battle.
     */
    teraCharge?: number;
    /**
     * API 21. How many participants can Dynamax in the whole raid (1–4),
     * players and allies alike, as in Sword and Shield where only one does.
     * The first to Dynamax takes it: once the limit is reached, nobody else
     * sees the Dynamax button, and the others' battle logs say who used it.
     * Players who picked Dynamax at the same time as the last one get their
     * move without it. Without it, each player can Dynamax once in their own
     * battle, as before. Players still need their Dynamax Band.
     */
    dynamaxLimit?: number;
    /**
     * API 22. Turns for each player (1–50), like the storm in Sword and Shield
     * (10 there). Each player counts their own: they battle on their own screen
     * and at their own pace. Every action is a turn: a move, an item, a cheer.
     * A player who uses them up is out of the raid, like a faint, and a
     * `raid_turn` event comes after each turn. When nobody is left battling
     * and someone ran out of turns, the raid ends with `timeout`. AI allies
     * have no turns: they keep acting while someone battles.
     */
    turnLimit?: number;
    /**
     * API 27. Which look the raid screen uses: the subfolder of
     * `textures/ui/battle/raid/` its textures come from. Without it, `"tera"`
     * when `terastallized` is true, `"dynamax"` with a dynamaxed boss, and the
     * plain folder otherwise. `"default"` forces the plain folder.
     */
    screenStyle?: "default" | "dynamax" | "tera";
    /**
     * API 31. The battle mechanics players can use in this raid: `["dynamax"]`,
     * `["tera"]`, or `[]` for none. The others don't show up on their battle
     * screen, even with the accessory in the off-hand, and `battleGimmicks`
     * answers `false` for them. When the battle starts, the log says once what
     * can be used. Without it, everything works as before. AI allies follow
     * their own `dynamax` setting. An older base ignores it.
     */
    gimmicks?: RaidGimmick[];
    /**
     * API 33. Shared turns, as in Sword and Shield. Only with `dynamax` (the
     * request fails otherwise). Every turn all players choose, then the
     * players' Pokémon, the AI allies and the boss act one after another,
     * fastest first (move priority counts). The boss acts **once per turn**,
     * against one player or ally picked at random; the others read it in their
     * battle log. Each player has 15 seconds to choose; whoever doesn't gets a
     * random move, and 5 seconds later loses the turn if they still don't
     * answer (bag open, say). A cheer or an item uses up the player's turn.
     * `turnLimit` then counts shared turns for everyone, and `raid_turn` comes
     * once per player after each shared turn, all with the same `turn`.
     * Without it (default), each player battles at their own pace as before.
     */
    sharedTurns?: boolean;
    /**
     * API 33. Chance (0–1) that the Dynamaxed boss uses a Max Move on its
     * turn; otherwise it uses one of its normal moves, with all its effects.
     * Default: 1 (Max Moves only, as before), or 1/3 with `sharedTurns`. Only
     * with `dynamax`.
     */
    maxMoveChance?: number;
}
/** API 31. A battle mechanic for {@link RaidOptions.gimmicks}. */
export type RaidGimmick = "mega" | "dynamax" | "tera" | "z";
/**
 * API 18. An AI ally in a raid. The API spawns its Pokémon in a free spot in
 * front of the boss, like a player's, with the NPC standing behind it, and
 * removes both when the raid ends. Nobody can talk to the NPC or battle it.
 *
 * - Every 10 seconds, while someone is battling, it picks a damaging move
 *   with the trainer AI and the damage comes off the boss's common HP.
 *   Shields, `damageTaken` and `guard` apply as for a player.
 * - The boss hits back in the same exchange; the faster Pokémon goes first.
 * - Every player sees one line per action in their battle log
 *   ("Ana: Flamethrower (−48 HP)"). There's no HP bar for allies.
 * - Allies never terastallize, never get Max Moves used on them, and don't
 *   use status moves.
 * - Cheers from players reach them too. With `revive`, a fainted ally comes
 *   back after the same wait as a player; otherwise it's out. A faint costs
 *   `faintPenalty` like a player's.
 */
export interface RaidAlly {
    /** Shown above its head and in the battle log. Plain text, 1–32 characters. */
    name: string;
    /** A trainer skin, as in {@link NpcDefinition.skin}. Unknown: an error. Without it, always the same one for the same name. */
    skin?: string;
    /** Same fields as `give`. */
    pokemon: PokemonRequest;
    /** How well it plays, 0 to 1. Default: a regular trainer's. */
    skill?: number;
    /**
     * API 21. It Dynamaxes once, from its second turn (about 20 seconds in, so
     * players get the first chance), if the raid's `dynamaxLimit` isn't used
     * up. Its HP grows like a player's Pokémon's, and its next 3 actions are
     * Max Moves (their power, never missing, 2 shields each). No Gigantamax.
     * Comes with the usual `dynamax` event, with `ally` instead of `player`.
     */
    dynamax?: boolean;
}
/** API 18. How an AI ally did, in `raid_end`. */
export interface RaidAllyResult {
    name: string;
    /** `fainted`: it fainted and didn't come back. */
    result: "won" | "lost" | "fainted";
    /** HP it took off the boss. */
    damage: number;
}
/** API 16. What `endRaid` takes. */
export interface EndRaidOptions {
    /**
     * `won`: as if the boss fainted, catch phase included. `lost`: lost for
     * everyone (`raid_end` with `failed`). `aborted`: the same, but every
     * battle ends as cancelled and `raid_end` says `aborted`.
     */
    result: "won" | "lost" | "aborted";
}
/**
 * API 20. A player in `startRaid` with the Pokémon they take into the raid.
 */
export interface RaidPlayer {
    player: PlayerLike;
    /**
     * API 32. The `id` of a rental Pokémon of that player (`createRental`):
     * they battle with it instead of their party, which isn't touched (no HP,
     * experience or friendship change). Can't go with `pokemon`. If the rental
     * doesn't exist, belongs to someone else, is already battling or has
     * fainted, the whole `startRaid` is rejected.
     */
    rental?: string;
    /**
     * The `uuid` of a Pokémon in their party, as `party(player)` gives it.
     * If it isn't in the party any more, has fainted or can't battle, the
     * player goes to `notStarted` with the reason in `reasons`: another
     * Pokémon is never used in its place. Without it, the one they picked
     * with `setRaidPokemon`, or else the usual one (the Pokémon they have out,
     * then the one selected in the party panel, then the first able to battle).
     */
    pokemon?: string;
}
/** API 8. What `startRaid` takes. */
export interface StartRaidRequest extends RaidOptions {
    /**
     * The boss: a wild Pokémon you spawned with `spawn` (its `entityId`). One
     * spawned with `raid` works too: the options of this call replace the ones
     * of its `raid`.
     */
    entity: string;
    /**
     * 1 to 4 players, each within 32 blocks of the boss, in its dimension.
     * API 18: 4 minus the number of `allies`. API 20: a `RaidPlayer` sets the
     * Pokémon one of them takes; both kinds can be mixed.
     */
    players: Array<PlayerLike | RaidPlayer>;
}
/**
 * API 32. A rental Pokémon: one that belongs to nobody. It isn't in the
 * player's party or PC, isn't saved on the player and doesn't count as
 * caught in the Pokédex. It's tied to one player until `releaseRental`, until
 * that player leaves, or until the world closes. Its `id` is also its `uuid`.
 *
 * `hp` here is `{ current, max }`, as in `pokemonDetails`.
 */
export interface RentalPokemon extends PokemonDetails {
    id: string;
    /** One or two types, of its form. */
    types: string[];
}
/** API 32. What `updateRental` changes; all optional. */
export interface RentalUpdate {
    /** Sets its HP (capped at its max). 0 leaves it fainted. Not with `heal`. */
    hp?: number;
    /** Adds this many HP, or `"full"`. Not with `hp`. */
    heal?: number | "full";
    /** `true` clears its status (burn, poison, sleep…). */
    cure?: boolean;
    /** An item id to hold, or `null` to take it away. */
    heldItem?: string | null;
    /** `"full"`, or the PP of each move in order (capped at each move's max). */
    pp?: "full" | number[];
}
/** API 8. What `startRaid` returns. */
export interface StartRaidResult {
    raidId: number;
    entityId: string;
    /** Ids of the players whose battle started. */
    players: string[];
    /** Ids of the ones that didn't: they count as `left` in `raid_end`. */
    notStarted: string[];
    /**
     * API 20. Why some of `notStarted` didn't start, by player id: for now,
     * that the Pokémon picked for them can't battle or isn't in their party.
     * The rest of `notStarted` have no entry.
     */
    reasons: Record<string, string>;
}
/**
 * What `registerAddon` returns: ask Cobblemon Bedrock to do or tell you things.
 * Every call returns a promise that resolves a tick later at the earliest, and
 * rejects with the reason if the request is invalid.
 */
export interface CobblemonClient {
    spawn(request: SpawnRequest): Promise<SpawnResult>;
    give(request: GiveRequest): Promise<GiveResult>;
    /** A battle against a wild Pokémon already in the world. */
    startBattle(player: PlayerLike, entityId: string): Promise<{
        battle: boolean;
    }>;
    /**
     * API 8. A Dynamax raid against a wild Pokémon you spawned: one boss and
     * one HP bar, each player in their own battle against it. The outcome
     * comes in `raid_end`.
     */
    startRaid(request: StartRaidRequest): Promise<StartRaidResult>;
    /**
     * API 16. Ends one of your raids now, for a rule of your own (an objective,
     * a boss that flees). Rejected if the raid isn't yours or is already over
     * (in its catch phase, too).
     */
    endRaid(raidId: number, options: EndRaidOptions): Promise<{
        raidId: number;
        result: EndRaidOptions["result"];
    }>;
    /**
     * API 20. The Pokémon (its `uuid`, from `party`) a player takes into their
     * next raid of yours: the one they open throwing a Dynamax Ball at a boss
     * you spawned with `raid`, or a `startRaid` that doesn't give their
     * `pokemon`. It's used up by that one raid, and forgotten when the player
     * leaves the world; `null` clears it. Rejected if the Pokémon isn't in
     * their party or can't battle. If it can't battle by the time the raid
     * opens, the player stays out of it and is told why; a thrower who can't
     * join doesn't open the raid at all.
     */
    setRaidPokemon(player: PlayerLike, pokemon: string | null): Promise<void>;
    /**
     * API 32. Creates a rental Pokémon for a player, described like `give`'s
     * (species, form, level, moves, ability, item, nature, shiny, IVs,
     * `dynamaxLevel`, `gigantamaxFactor`…; no `ball`). Nobody gets it: pass its
     * `id` to `startRaid` (`players: [{ player, rental }]`) and release it with
     * `releaseRental`. Up to 16 at once per player and add-on.
     */
    createRental(player: PlayerLike, pokemon: PokemonRequest): Promise<{
        rental: RentalPokemon;
    }>;
    /** API 32. A rental Pokémon as it is now: after a raid, with the HP, PP and status it ended with. */
    rentalDetails(rental: string): Promise<{
        rental: RentalPokemon;
    }>;
    /** API 32. Changes a rental Pokémon between battles (not while it battles). */
    updateRental(rental: string, changes: RentalUpdate): Promise<{
        rental: RentalPokemon;
    }>;
    /** API 32. Forgets a rental Pokémon. Rejected while it battles. */
    releaseRental(rental: string): Promise<void>;
    /** Heals the player's whole party, like a healing machine. */
    heal(player: PlayerLike): Promise<void>;
    /**
     * Changes a Pokémon in a player's party (not in battle). Use it to apply
     * an item's effect from `item_used`, or as a reward.
     */
    updatePokemon(player: PlayerLike, uuid: string, changes: PokemonUpdate): Promise<{
        pokemon: PartyPokemon;
        evolved: boolean;
    }>;
    party(player: PlayerLike): Promise<{
        pokemon: PokemonSummary[];
    }>;
    /**
     * API 28. Everything about one Pokémon of the party or the PC: nature,
     * ability, real stats, IVs, EVs, moves, item, friendship, experience and
     * original trainer. Read-only; works in battle too.
     */
    pokemonDetails(player: PlayerLike, uuid: string): Promise<{
        pokemon: PokemonDetails;
    }>;
    /** API 28. The moves it can use now and the ones it could learn, by source. */
    learnableMoves(player: PlayerLike, uuid: string): Promise<LearnableMoves>;
    /**
     * API 28. Puts `move` in slot 0–3 of a party Pokémon, outside battle. Only
     * `levelUp` and `benched` moves, plus `tm`, `egg` and `tutor` with
     * `allowAll`. The new move starts with full PP; the replaced one goes to
     * `benched`.
     */
    setMove(player: PlayerLike, uuid: string, slot: number, move: string, options?: {
        allowAll?: boolean;
    }): Promise<{
        pokemon: PokemonDetails;
        benched: string[];
    }>;
    /** The species the player has seen or caught; `species` narrows the list. */
    pokedex(player: PlayerLike, species?: string[]): Promise<PokedexResult>;
    nearby(request: NearbyRequest): Promise<{
        pokemon: NearbyPokemon[];
    }>;
    species(id: string): Promise<SpeciesInfo>;
    /**
     * API 29. Every species in the Pokédex, with its forms. Needs no player.
     * Pages of `limit` entries (default 200, at most 300).
     */
    pokedexIndex(options?: {
        offset?: number;
        limit?: number;
    }): Promise<PokedexIndexResult>;
    /** API 29. Height, weight, Pokédex text, gender ratio and evolutions of a species or one of its forms. */
    pokedexEntry(species: string, form?: string | null): Promise<PokedexEntryInfo>;
    /**
     * API 29. Registers a wild Pokémon in the player's Pokédex as seen, like
     * Cobblemon Bedrock's own Pokédex scanner (species, form, gender, shiny).
     * Fires `pokedex_registered` the first time and `pokemon_encountered` with
     * `via: "scan"` every time. Fails for a Pokémon with a trainer, one in
     * battle, a raid boss, or one more than 128 blocks away.
     */
    pokedexScan(player: PlayerLike, entityId: string): Promise<PokedexScanResult>;
    /**
     * API 3. What can spawn somewhere and how likely it is, worked out the same
     * way Cobblemon Bedrock's spawner draws. Looks at one spot, not an area:
     * ask for several points if you want one.
     */
    spawnTable(request: SpawnTableRequest): Promise<SpawnTableResult>;
    /** API 3. Cobblemon's own conditions for 1–32 spawn entries (ids from `spawnTable` or `fishingTable`). */
    spawnDetail(ids: string[]): Promise<SpawnDetailResult>;
    /** API 3. What can bite on a player's rod and how likely it is. */
    fishingTable(player: PlayerLike, bucket?: string): Promise<FishingTableResult>;
    /** API 3. Sprite texture paths for 1–64 Pokémon. */
    sprites(pokemon: Array<{
        species: string;
        form?: string;
        shiny?: boolean;
    }>): Promise<{
        sprites: SpriteInfo[];
    }>;
    /**
     * API 3. Every spawn entry id (world and fishing, as Cobblemon's world
     * spawn pool), or only a species' ones: what Cobblenav's `catalogue grant
     * all` and `grant species` use. The same ids as `spawnTable`,
     * `fishingTable` and `wild_spawned`. A few requests under the hood.
     */
    spawnEntries(species?: string): Promise<{
        ids: string[];
    }>;
    /** API 3. Icon texture path and lang key for 1–64 item or block ids. */
    itemInfo(ids: string[]): Promise<{
        items: ItemInfo[];
    }>;
    /**
     * API 5. Which battle gimmicks a player can still use. Cobblemon Bedrock
     * enforces one per side per battle (mega, Dynamax, Tera or Z-Move), and a
     * mega Pokémon never terastallizes; ask here instead of keeping count.
     */
    battleGimmicks(player: PlayerLike): Promise<BattleGimmicks>;
    /**
     * API 3. Your part of a player's HUD: marks and lines that Cobblemon
     * Bedrock adds to the title it already sends. `null` takes it away. It
     * stays until you change it or the player leaves; it isn't shown while
     * the player scans with the Pokédex.
     */
    hud(player: PlayerLike, content: HudContent | null): Promise<{
        firstRow: number;
    }>;
    /** Puts one of your NPCs in the world. Needs Cobblemon Bedrock with API 2. */
    spawnNpc(request: SpawnNpcRequest): Promise<{
        entityId: string;
    }>;
    /** Removes one of your NPCs. */
    despawnNpc(entityId: string): Promise<void>;
    /**
     * Makes a block of yours a placeholder for NPCs: when it loads in the world
     * it turns into air and spawns the NPC its state says. Put it in your
     * structures where the NPC should stand.
     *
     * Call it when your script loads (like `registerAddon`), not later: block
     * components can only be registered on startup. The block needs
     * `"minecraft:custom_components": ["<blockId>"]`, a `minecraft:tick`
     * component and the state (`"<addon>:npc"`, 0–15).
     */
    npcMarker(blockId: string, npcs: Record<number, string>, options?: NpcMarkerOptions): void;
    /**
     * The same for Pokémon that stand in your structures (a Chansey in a
     * Pokémon Center): when the block loads, it turns into air and the Pokémon
     * its state says is spawned there. The block needs the component, a tick
     * and the state (`"<addon>:pokemon"`, 0–15).
     */
    pokemonMarker(blockId: string, pokemon: Record<number, SpawnRequest["pokemon"]>, options?: PokemonMarkerOptions): void;
    /**
     * Marks the center of one of your zones. The world keeps it, so the zone
     * works without any block left there. Marking the same zone again within
     * 8 blocks does nothing (`added: false`).
     */
    markZone(zone: string, at: Place): Promise<{
        added: boolean;
    }>;
    /**
     * A placeholder block that marks zones: when it loads, it turns into air and
     * marks the zone (or zones) its state says, centered on the block. Put it
     * in the middle piece of your village. The block needs the component, a
     * tick and the state (`"<addon>:zone"`, 0–15).
     */
    zoneMarker(blockId: string, zones: Record<number, string | string[]>, options?: ZoneMarkerOptions): void;
}
export {};
