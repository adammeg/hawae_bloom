import { seasonOn } from "../day";
import type {
  Collection,
  CollectionSlug,
  GardenObject,
  ObjectKind,
  ObjectShape,
  Rarity,
  Season,
  ZoneId,
} from "../types";
import { LEGACY_OBJECTS } from "./legacy-objects";

/**
 * "Secret Garden" catalogue v2 (reference schema `hawae_bloom_secret_garden_schema_v2`):
 * 52 objects in a soft fairy-tale style. Every object can be won by everyone:
 * collections are decorative themes that only raise the odds of their items
 * for related missions, so the garden never reveals a life stage, a pregnancy
 * or any health information. Seasonal objects are only won during their
 * season. Colours follow the official palette (deep teal #0A5C5C, bright teal
 * #1A9A9A, blush #F4D6DA, champagne gold #C9A84C, cream #F7F5F0).
 *
 * The first catalogue lives on in `legacy-objects.ts` for gardens that own it.
 */

export const COLLECTIONS: Collection[] = [
  {
    slug: "spring",
    name: "Floraison de printemps",
    description: "Une collection inspirée du renouveau et des fleurs printanières.",
  },
  {
    slug: "mother",
    name: "Jardin de tendresse",
    description: "Une collection florale douce célébrant le soin et les liens affectifs.",
  },
  {
    slug: "wisdom",
    name: "Jardin de sagesse",
    description: "Une collection paisible de plantes lunaires et de décorations intemporelles.",
  },
  {
    slug: "moonlight",
    name: "Jardin au clair de lune",
    description: "Un jardin nocturne lumineux aux accents argentés et violets.",
  },
  { slug: "bloom", name: "Jardin Bloom", description: "La collection emblématique de Hawae Bloom." },
  { slug: "renewal", name: "Jardin du renouveau", description: "Une collection célébrant les nouveaux départs." },
];

const LAND: ZoneId[] = ["meadow", "orchard", "grove", "terrace"];
const TREES: ZoneId[] = ["meadow", "orchard", "grove"];
const WATER: ZoneId[] = ["pond", "meadow"];
const EVERYWHERE: ZoneId[] = ["meadow", "orchard", "grove", "pond", "terrace"];
const SHELTERED: ZoneId[] = ["meadow", "grove", "terrace"];

const COPIES: Record<Rarity, number> = { common: 3, rare: 2, epic: 1, legendary: 1 };
const GROWTH: Partial<Record<ObjectKind, number>> = { flower: 3, plant: 3, tree: 4 };

function item(
  slug: string,
  name: string,
  description: string,
  kind: ObjectKind,
  rarity: Rarity,
  zones: ZoneId[],
  shape: ObjectShape,
  options: { collections?: CollectionSlug[]; starter?: boolean; season?: Season; growthStages?: number } = {},
): GardenObject {
  return {
    slug,
    name,
    description,
    kind,
    rarity,
    zones,
    growthStages: options.growthStages ?? GROWTH[kind] ?? 1,
    maxCopies: COPIES[rarity],
    shape,
    ...(options.collections ? { collections: options.collections } : {}),
    ...(options.starter ? { starter: true } : {}),
    ...(options.season ? { season: options.season } : {}),
  };
}

export const GARDEN_OBJECTS: GardenObject[] = [
  // ------------------------------------------------------------ Flowers
  item(
    "flower_eternal_rose",
    "Rose éternelle",
    "Une rose rose intemporelle sous un délicat dôme de verre.",
    "flower",
    "epic",
    LAND,
    {
      type: "flower",
      form: "rose",
      petals: 15,
      petalColor: "#E86A8A",
      centerColor: "#C44E6E",
      height: 0.42,
      dome: true,
      glow: "#FFE3EC",
    },
    { collections: ["mother"] },
  ),
  item(
    "flower_celestial_lily",
    "Lys céleste",
    "Un lys bleu-violet diffusant une douce lumière étoilée.",
    "flower",
    "legendary",
    LAND,
    {
      type: "flower",
      form: "lily",
      petals: 6,
      petalColor: "#8C8FE0",
      centerColor: "#F4E6A1",
      height: 0.6,
      glow: "#C9CCFF",
    },
    { collections: ["moonlight"] },
  ),
  item(
    "flower_zen_lavender",
    "Lavande zen",
    "Un bouquet de lavande dans un pot en céramique.",
    "flower",
    "common",
    LAND,
    {
      type: "flower",
      form: "spike",
      petals: 0,
      petalColor: "#9A86C9",
      centerColor: "#7E69B3",
      height: 0.42,
      pot: true,
    },
    { starter: true },
  ),
  item(
    "flower_royal_peony",
    "Pivoine royale",
    "Des pétales roses généreux avec un cœur doré champagne.",
    "flower",
    "rare",
    LAND,
    { type: "flower", form: "peony", petals: 18, petalColor: "#F2A7B8", centerColor: "#E3C57A", height: 0.45 },
    { collections: ["spring", "bloom"] },
  ),
  item(
    "flower_joyful_sunflower",
    "Tournesol joyeux",
    "Un tournesol lumineux qui suit doucement la lumière.",
    "flower",
    "common",
    LAND,
    { type: "flower", form: "sunflower", petals: 16, petalColor: "#F2C230", centerColor: "#6B4A2A", height: 0.8 },
    { collections: ["spring"], starter: true },
  ),

  // ------------------------------------------------------------ Trees
  item(
    "tree_flowering_cherry",
    "Cerisier en fleurs",
    "Un cerisier sakura libérant de délicats pétales roses.",
    "tree",
    "epic",
    TREES,
    { type: "tree", form: "cherry", crown: "blossom", crownColor: "#F4B6C8", trunkColor: "#7A5A48", height: 2 },
  ),
  item(
    "tree_of_life",
    "Arbre de vie",
    "Un arbre ancien aux racines doucement lumineuses et dorées.",
    "tree",
    "legendary",
    TREES,
    {
      type: "tree",
      form: "life",
      crown: "round",
      crownColor: "#9CC9A0",
      trunkColor: "#8A6B4A",
      height: 2.3,
      fruitColor: "#E8C35A",
      glow: "#FFE29A",
    },
    { collections: ["wisdom"], growthStages: 5 },
  ),
  item(
    "tree_gentle_magnolia",
    "Magnolia doux",
    "Un arbre élégant aux fleurs blanches et rose poudré.",
    "tree",
    "common",
    TREES,
    { type: "tree", form: "magnolia", crown: "blossom", crownColor: "#FBE3E8", trunkColor: "#7E6656", height: 1.8 },
    { collections: ["renewal"], starter: true },
  ),
  item(
    "tree_enchanted_olive",
    "Olivier enchanté",
    "Un olivier sculptural portant de petits fruits dorés.",
    "tree",
    "rare",
    TREES,
    {
      type: "tree",
      form: "olive",
      crown: "round",
      crownColor: "#8FAE8B",
      trunkColor: "#6B5642",
      height: 1.9,
      fruitColor: "#E8C35A",
    },
  ),
  item(
    "tree_moonlight_tree",
    "Arbre de lune",
    "Un arbre aux feuilles argentées qui scintillent la nuit.",
    "tree",
    "rare",
    TREES,
    {
      type: "tree",
      crown: "round",
      crownColor: "#C8D3E6",
      trunkColor: "#5E5A72",
      height: 1.9,
      fruitColor: "#EEF2FF",
      glow: "#DDE6FF",
    },
    { collections: ["moonlight"] },
  ),

  // ------------------------------------------------------------ Animals
  item(
    "animal_crystal_butterfly",
    "Papillon de cristal",
    "Un papillon translucide aux reflets de pierres précieuses.",
    "animal",
    "rare",
    EVERYWHERE,
    { type: "animal", species: "butterfly", form: "crystal", color: "#A8E0F0" },
    { collections: ["bloom"] },
  ),
  item(
    "animal_singing_bird",
    "Oiseau chanteur",
    "Un petit oiseau turquoise qui chante depuis une branche.",
    "animal",
    "common",
    EVERYWHERE,
    { type: "animal", species: "bird", form: "tit", color: "#1A9A9A" },
  ),
  item(
    "animal_gentle_rabbit",
    "Lapin doux",
    "Un lapin blanc curieux portant une petite couronne de fleurs.",
    "animal",
    "common",
    LAND,
    { type: "animal", species: "rabbit", color: "#F7F5F0", garland: true },
    { collections: ["mother"] },
  ),
  item(
    "animal_lucky_ladybug",
    "Coccinelle porte-bonheur",
    "Une petite coccinelle aux points dorés.",
    "animal",
    "common",
    LAND,
    { type: "animal", species: "ladybug", color: "#D94A3A" },
  ),

  // ------------------------------------------------------------ Decorations
  item(
    "decor_flower_fountain",
    "Fontaine aux fleurs",
    "Une fontaine à étages entourée de lianes fleuries.",
    "fountain",
    "epic",
    SHELTERED,
    { type: "structure", model: "flower-fountain", color: "#E9E4D8", accent: "#E7A3B3" },
  ),
  item(
    "decor_garden_bench",
    "Banc du jardin",
    "Un banc turquoise et or aux détails floraux délicats.",
    "decoration",
    "common",
    SHELTERED,
    { type: "structure", model: "bench", color: "#1A9A9A", accent: "#C9A84C" },
    { starter: true },
  ),
  item(
    "decor_magic_lantern",
    "Lanterne magique",
    "Une lanterne ouvragée diffusant une lumière féerique et chaude.",
    "decoration",
    "rare",
    LAND,
    { type: "structure", model: "lantern", color: "#C9A84C", accent: "#0A5C5C" },
  ),
  item(
    "decor_floral_arch",
    "Arche florale",
    "Une arche végétale tressée de roses et de jasmin.",
    "decoration",
    "rare",
    LAND,
    { type: "structure", model: "arch", color: "#F7F5F0" },
    { collections: ["bloom"] },
  ),
  item(
    "decor_rose_pergola",
    "Pergola aux roses",
    "Une pergola en bois couverte de roses grimpantes.",
    "decoration",
    "epic",
    SHELTERED,
    { type: "structure", model: "pergola", color: "#9C7651", accent: "#E86A8A" },
    { collections: ["mother"] },
  ),

  // ------------------------------------------------------------ Structures
  item(
    "struct_dream_pavilion",
    "Pavillon des rêves",
    "Un pavillon de jardin en verre turquoise et or.",
    "structure",
    "legendary",
    SHELTERED,
    { type: "structure", model: "pavilion", color: "#1A9A9A", accent: "#C9A84C" },
  ),
  item(
    "struct_flower_house",
    "Maison des fleurs",
    "Une chaumière féerique au toit végétal fleuri.",
    "structure",
    "epic",
    SHELTERED,
    { type: "structure", model: "cottage", color: "#F2E3C6", accent: "#E7A3B3" },
  ),
  item(
    "struct_zen_bridge",
    "Pont zen",
    "Un pont de bois arqué au-dessus d’un ruisseau.",
    "structure",
    "rare",
    EVERYWHERE,
    { type: "structure", model: "bridge", color: "#9C7651", accent: "#7A5A48" },
  ),
  item(
    "struct_botanical_greenhouse",
    "Serre botanique",
    "Une serre victorienne destinée aux plantes rares.",
    "structure",
    "legendary",
    SHELTERED,
    { type: "structure", model: "greenhouse", color: "#BFE3DF", accent: "#0A5C5C" },
  ),

  // ------------------------------------------------------------ Water features
  item(
    "water_crystal_pond",
    "Étang de cristal",
    "Un étang limpide avec des nénuphars et une eau lumineuse.",
    "fountain",
    "rare",
    WATER,
    { type: "structure", model: "pond", color: "#8ED1D1" },
  ),
  item(
    "water_royal_lily_pond",
    "Étang aux nénuphars royaux",
    "Un étang rempli de grands nénuphars flottants.",
    "fountain",
    "epic",
    WATER,
    { type: "structure", model: "lily-pond", color: "#6FC1C4", accent: "#F4D6DA" },
  ),
  item(
    "water_gentle_waterfall",
    "Cascade douce",
    "Une petite cascade sur des rochers couverts de mousse.",
    "fountain",
    "epic",
    EVERYWHERE,
    { type: "structure", model: "waterfall", color: "#8ED1D1", accent: "#6F9E76" },
  ),
  item("water_magic_lake", "Lac magique", "Un lac lumineux reflétant un ciel étoilé.", "fountain", "legendary", WATER, {
    type: "structure",
    model: "lake",
    color: "#2E4F8F",
    accent: "#FFE29A",
  }),

  // ------------------------------------------------------------ Rare treasures
  item(
    "special_wellbeing_bubble",
    "Bulle de bien-être",
    "Une sphère irisée flottante contenant de minuscules fleurs.",
    "special",
    "legendary",
    EVERYWHERE,
    { type: "treasure", model: "bubble", color: "#CFE8F5", accent: "#F4B6C8" },
  ),
  item(
    "special_bloom_book",
    "Livre de Bloom",
    "Un livre enchanté ouvert d’où s’élèvent des fleurs.",
    "special",
    "epic",
    SHELTERED,
    { type: "treasure", model: "book", color: "#0A5C5C", accent: "#F4B6C8" },
  ),
  item(
    "special_magic_mirror",
    "Miroir magique",
    "Un miroir sur pied ouvragé avec un cadre doré.",
    "special",
    "rare",
    SHELTERED,
    { type: "treasure", model: "mirror", color: "#C9A84C", accent: "#D8EEF2" },
  ),
  item(
    "special_dream_chest",
    "Coffre aux rêves",
    "Un coffre turquoise et or rempli de pollen lumineux.",
    "special",
    "epic",
    LAND,
    { type: "treasure", model: "chest", color: "#1A9A9A", accent: "#C9A84C" },
  ),
  item(
    "special_moon_crystal",
    "Cristal de lune",
    "Un amas de cristaux de lune translucides.",
    "special",
    "rare",
    LAND,
    { type: "treasure", model: "crystal", color: "#C9C2F0", accent: "#EEF0FF" },
    { collections: ["moonlight"] },
  ),
  item(
    "special_wish_stone",
    "Pierre aux souhaits",
    "Une ancienne pierre moussue ornée de runes dorées décoratives.",
    "special",
    "common",
    LAND,
    { type: "treasure", model: "wish-stone", color: "#8E9A8A", accent: "#C9A84C" },
    { collections: ["wisdom"] },
  ),

  // ------------------------------------------------------------ Magical plants
  item(
    "plant_star_bush",
    "Buisson étoilé",
    "Un arbuste arrondi couvert de petites fleurs en forme d’étoiles.",
    "plant",
    "common",
    LAND,
    { type: "plant", form: "star-bush", leaves: 10, color: "#6F9E76", height: 0.55, accent: "#FFF4C2" },
  ),
  item(
    "plant_moon_fern",
    "Fougère de lune",
    "Une fougère vert argenté aux frondes délicatement lumineuses.",
    "plant",
    "rare",
    LAND,
    { type: "plant", form: "fern", leaves: 8, color: "#A9C2B5", height: 0.55, glow: "#E3F2EC" },
    { collections: ["wisdom"] },
  ),
  item(
    "plant_fairy_mushroom",
    "Champignon des fées",
    "Un champignon rose poudré au chapeau lumineux et moucheté d’or.",
    "plant",
    "rare",
    LAND,
    {
      type: "plant",
      form: "mushroom",
      leaves: 3,
      color: "#F4C3CC",
      height: 0.4,
      accent: "#E8C35A",
      glow: "#FFD6E0",
    },
  ),
  item(
    "plant_celestial_ivy",
    "Lierre céleste",
    "Un lierre grimpant aux petites feuilles turquoise et fleurs délicates.",
    "plant",
    "common",
    SHELTERED,
    { type: "plant", form: "ivy", leaves: 10, color: "#4FB3A9", height: 0.7, accent: "#F7F5F0" },
  ),
  item(
    "plant_crystal_cactus",
    "Cactus de cristal",
    "Un petit cactus pastel aux extrémités cristallines translucides.",
    "plant",
    "epic",
    LAND,
    { type: "plant", form: "cactus", leaves: 4, color: "#B9D8C2", height: 0.45, accent: "#E6E1FF" },
  ),
  item(
    "plant_floating_lotus",
    "Lotus flottant",
    "Un lotus lumineux posé sur une feuille flottante.",
    "plant",
    "epic",
    WATER,
    {
      type: "plant",
      form: "lotus",
      leaves: 8,
      color: "#F4C6D2",
      height: 0.25,
      accent: "#6FA77A",
      glow: "#FFE8EF",
    },
    { collections: ["renewal"] },
  ),

  // ------------------------------------------------------------ Seeds and garden resources
  item(
    "seed_life_pouch",
    "Graine de vie",
    "Un petit sachet de lin rempli de graines lumineuses.",
    "special",
    "common",
    SHELTERED,
    { type: "treasure", model: "pouch", color: "#E9DCC2", accent: "#FFE29A" },
    { collections: ["renewal"] },
  ),
  item(
    "seed_love_pouch",
    "Graine d’amour",
    "Un sachet rose poudré noué d’un ruban doré.",
    "special",
    "rare",
    SHELTERED,
    { type: "treasure", model: "pouch", color: "#F4C3CC", accent: "#C9A84C" },
  ),
  item(
    "seed_golden_orb",
    "Graine royale",
    "Une petite sphère dorée qui brille comme un soleil miniature.",
    "special",
    "epic",
    SHELTERED,
    { type: "treasure", model: "orb", color: "#E8C35A", accent: "#FFF1C2" },
  ),
  item(
    "seed_eternal_flask",
    "Fiole éternelle",
    "Une fiole de verre contenant une graine magique et une douce lumière.",
    "special",
    "legendary",
    SHELTERED,
    { type: "treasure", model: "flask", color: "#CFE8F5", accent: "#F4B6C8" },
  ),
  item(
    "resource_golden_watering_can",
    "Arrosoir doré",
    "Un petit arrosoir couleur or champagne.",
    "special",
    "rare",
    LAND,
    { type: "treasure", model: "watering-can", color: "#D8B866", accent: "#8ED1D1" },
  ),

  // ------------------------------------------------------------ Decor and ambience
  item(
    "decor_wishing_well",
    "Puits aux souhaits",
    "Un petit puits de pierre décoré de fleurs et de détails dorés.",
    "decoration",
    "epic",
    LAND,
    { type: "structure", model: "well", color: "#D9D2C3", accent: "#C9A84C" },
  ),
  item(
    "decor_wind_chimes",
    "Carillon des fées",
    "De délicats carillons dorés suspendus à une branche fleurie.",
    "decoration",
    "rare",
    LAND,
    { type: "structure", model: "chimes", color: "#C9A84C", accent: "#F4D6DA" },
  ),
  item(
    "decor_stone_path",
    "Allée de pierres fleuries",
    "Une allée courbe de pierres claires bordée de petites fleurs.",
    "decoration",
    "common",
    EVERYWHERE,
    { type: "structure", model: "stone-path", color: "#EFE7DA", accent: "#F4B6C8" },
    { starter: true },
  ),
  item(
    "decor_glowing_lamp_posts",
    "Lampadaire du jardin",
    "Un lampadaire élancé avec une lanterne de verre chaleureuse.",
    "decoration",
    "common",
    LAND,
    { type: "structure", model: "lamp", color: "#2F4A4A", accent: "#FFD98A" },
    { starter: true },
  ),

  // ------------------------------------------------------------ Seasonal
  item(
    "season_autumn_maple",
    "Érable d’automne",
    "Un petit érable aux feuilles ambrées et rosées.",
    "tree",
    "rare",
    TREES,
    {
      type: "tree",
      form: "maple",
      crown: "round",
      crownColor: "#D9893F",
      trunkColor: "#6B4A35",
      height: 1.7,
      fruitColor: "#E7A3B3",
    },
    { season: "autumn" },
  ),
  item(
    "season_winter_snow_globe",
    "Boule de neige hivernale",
    "Une boule de verre contenant un minuscule jardin enneigé.",
    "special",
    "epic",
    SHELTERED,
    { type: "treasure", model: "snow-globe", color: "#DDEFF5", accent: "#C9A84C" },
    { season: "winter" },
  ),
  item(
    "season_summer_hibiscus",
    "Hibiscus d’été",
    "Un hibiscus corail éclatant dans un pot décoratif.",
    "flower",
    "common",
    LAND,
    {
      type: "flower",
      form: "hibiscus",
      petals: 5,
      petalColor: "#F2735A",
      centerColor: "#F4D35E",
      height: 0.45,
      pot: true,
    },
    { season: "summer" },
  ),
  item(
    "season_spring_star",
    "Étoile du printemps",
    "Une étoile dorée entourée de fleurs printanières.",
    "special",
    "legendary",
    LAND,
    { type: "treasure", model: "star", color: "#E8C35A", accent: "#F4D6DA" },
    { collections: ["spring"], season: "spring" },
  ),
];

/** The welcome gift of every new garden. */
export const WELCOME_OBJECT = "seed_life_pouch";

/** Every object a garden can contain, current and retired. */
export const ALL_GARDEN_OBJECTS: GardenObject[] = [...GARDEN_OBJECTS, ...LEGACY_OBJECTS];

export const GARDEN_OBJECTS_BY_SLUG: ReadonlyMap<string, GardenObject> = new Map(
  ALL_GARDEN_OBJECTS.map((object) => [object.slug, object]),
);

/** Part of the current catalogue (shown in collections, can be won in its season). */
export function inCatalogue(object: GardenObject): boolean {
  return object.maxCopies > 0 && !object.retired;
}

/** Can be given as a reward now: in the catalogue and, for seasonal objects, in season (Tunis calendar). */
export function isRewardable(object: GardenObject, now: Date = new Date()): boolean {
  return inCatalogue(object) && (!object.season || object.season === seasonOn(now));
}
