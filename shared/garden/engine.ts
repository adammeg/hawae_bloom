import { createRng, pickOne, randomInt } from "../random";
import type { GardenObject, ZoneId } from "../types";

/**
 * Garden Engine: deterministic generation from a seed, zones, placement rules,
 * growth and versioned operations. The garden reflects engagement (missions
 * completed), never health status.
 */

export const GRID_SIZE = 12;

export type Zone = {
  id: ZoneId;
  name: string;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  unlockAtMissions: number;
};

/** Zones of the 12 × 12 grid. The meadow is open from the start; others open with engagement. */
export const ZONES: Zone[] = [
  { id: "meadow", name: "Prairie", x0: 3, z0: 3, x1: 8, z1: 8, unlockAtMissions: 0 },
  { id: "orchard", name: "Verger", x0: 0, z0: 0, x1: 11, z1: 2, unlockAtMissions: 3 },
  { id: "grove", name: "Bosquet", x0: 0, z0: 3, x1: 2, z1: 8, unlockAtMissions: 8 },
  { id: "pond", name: "Bassin", x0: 9, z0: 3, x1: 11, z1: 8, unlockAtMissions: 15 },
  { id: "terrace", name: "Terrasse", x0: 0, z0: 9, x1: 11, z1: 11, unlockAtMissions: 25 },
];

export type Rotation = 0 | 90 | 180 | 270;

export type GardenItem = {
  id: string;
  objectSlug: string;
  x: number;
  z: number;
  rotation: Rotation;
  /** ISO date-time: growth is computed from it. */
  plantedAt: string;
};

export type TerrainStyle = {
  /** Palette variant derived from the official Hawae Bloom palette. */
  groundColor: string;
  pathColor: string;
  accentColor: string;
  hillSeed: number;
  pathVariant: 0 | 1 | 2 | 3;
};

export type GardenState = {
  seed: number;
  version: number;
  terrain: TerrainStyle;
  items: GardenItem[];
  unlockedZones: ZoneId[];
};

export type Inventory = Map<string, number>;

const GROUND = ["#CFE3D4", "#D7E6CF", "#C9DFD6", "#DCE8D2"];
const PATHS = ["#EFE4D2", "#F2E8DA", "#E9DECB"];
const ACCENTS = ["#F4D6DA", "#FAF1F3", "#C9A84C", "#1A9A9A"];

export function zoneAt(x: number, z: number): Zone | undefined {
  return ZONES.find((zone) => x >= zone.x0 && x <= zone.x1 && z >= zone.z0 && z <= zone.z1);
}

export function unlockedZonesFor(completedMissions: number): ZoneId[] {
  return ZONES.filter((zone) => completedMissions >= zone.unlockAtMissions).map((zone) => zone.id);
}

function freeCells(state: Pick<GardenState, "items">, zone: Zone): { x: number; z: number }[] {
  const taken = new Set(state.items.map((item) => `${item.x}:${item.z}`));
  const cells: { x: number; z: number }[] = [];
  for (let x = zone.x0; x <= zone.x1; x += 1)
    for (let z = zone.z0; z <= zone.z1; z += 1) if (!taken.has(`${x}:${z}`)) cells.push({ x, z });
  return cells;
}

/**
 * Creates a visually distinctive starter garden from a seed: one tree, a few
 * flowers, one decoration, the meadow open and the other zones locked.
 */
export function createGarden(seed: number, catalogue: readonly GardenObject[], now: Date): GardenState {
  const rng = createRng(seed);
  const terrain: TerrainStyle = {
    groundColor: pickOne(rng, GROUND)!,
    pathColor: pickOne(rng, PATHS)!,
    accentColor: pickOne(rng, ACCENTS)!,
    hillSeed: randomInt(rng, 1, 2 ** 30),
    pathVariant: randomInt(rng, 0, 3) as TerrainStyle["pathVariant"],
  };
  const state: GardenState = { seed, version: 1, terrain, items: [], unlockedZones: unlockedZonesFor(0) };
  const meadow = ZONES[0]!;
  const starters = catalogue.filter((object) => object.collection === "first_steps");
  const pick = (kind: GardenObject["kind"]) => starters.filter((object) => object.kind === kind);
  const plan: GardenObject[] = [
    pickOne(rng, pick("tree")),
    ...[0, 1, 2].map(() => pickOne(rng, pick("flower"))),
    pickOne(rng, pick("decoration").concat(pick("structure"))),
  ].filter((object): object is GardenObject => Boolean(object));
  plan.forEach((object, index) => {
    const cell = pickOne(rng, freeCells(state, meadow));
    if (!cell) return;
    state.items.push({
      id: `starter-${index + 1}`,
      objectSlug: object.slug,
      x: cell.x,
      z: cell.z,
      rotation: ([0, 90, 180, 270] as const)[randomInt(rng, 0, 3)]!,
      plantedAt: now.toISOString(),
    });
  });
  return state;
}

/** Growth stage (0-based) from the planting date: one stage per day, never lost. */
export function growthStage(item: GardenItem, object: GardenObject | undefined, now: Date): number {
  if (!object || object.growthStages <= 1) return 0;
  const days = Math.floor((now.getTime() - new Date(item.plantedAt).getTime()) / 86_400_000);
  return Math.max(0, Math.min(object.growthStages - 1, days));
}

// ---------------------------------------------------------------------------
// Operations (versioned, validated identically on device and server)
// ---------------------------------------------------------------------------

export type GardenOperation =
  | { type: "place"; itemId: string; objectSlug: string; x: number; z: number; rotation: Rotation }
  | { type: "move"; itemId: string; x: number; z: number; rotation: Rotation }
  | { type: "store"; itemId: string };

export type GardenOpResult = { ok: true; state: GardenState; inventory: Inventory } | { ok: false; error: string };

function canOccupy(
  state: GardenState,
  object: GardenObject,
  x: number,
  z: number,
  ignoreItemId?: string,
): string | null {
  if (!Number.isInteger(x) || !Number.isInteger(z) || x < 0 || z < 0 || x >= GRID_SIZE || z >= GRID_SIZE)
    return "Case hors du jardin";
  const zone = zoneAt(x, z);
  if (!zone) return "Case hors des zones";
  if (!state.unlockedZones.includes(zone.id)) return "Zone encore fermée";
  if (!object.zones.includes(zone.id)) return `${object.name} ne se place pas dans la zone ${zone.name}`;
  if (state.items.some((item) => item.id !== ignoreItemId && item.x === x && item.z === z)) return "Case déjà occupée";
  return null;
}

export function applyGardenOperation(
  state: GardenState,
  inventory: Inventory,
  operation: GardenOperation,
  catalogue: ReadonlyMap<string, GardenObject>,
  now: Date,
): GardenOpResult {
  if (operation.type === "place") {
    const object = catalogue.get(operation.objectSlug);
    if (!object) return { ok: false, error: "Objet inconnu" };
    if ((inventory.get(object.slug) ?? 0) < 1) return { ok: false, error: "Objet absent de l'inventaire" };
    if (state.items.some((item) => item.id === operation.itemId))
      return { ok: false, error: "Identifiant déjà utilisé" };
    // Planting a seed places the plant it grows into.
    const placed = object.kind === "seed" && object.growsInto ? catalogue.get(object.growsInto) : object;
    if (!placed) return { ok: false, error: "Plante inconnue" };
    const error = canOccupy(state, placed, operation.x, operation.z);
    if (error) return { ok: false, error };
    const nextInventory = new Map(inventory);
    nextInventory.set(object.slug, (nextInventory.get(object.slug) ?? 0) - 1);
    const item: GardenItem = {
      id: operation.itemId,
      objectSlug: placed.slug,
      x: operation.x,
      z: operation.z,
      rotation: operation.rotation,
      plantedAt: now.toISOString(),
    };
    return {
      ok: true,
      inventory: nextInventory,
      state: { ...state, version: state.version + 1, items: [...state.items, item] },
    };
  }
  const item = state.items.find((entry) => entry.id === operation.itemId);
  if (!item) return { ok: false, error: "Élément introuvable" };
  const object = catalogue.get(item.objectSlug);
  if (!object) return { ok: false, error: "Objet inconnu" };
  if (operation.type === "move") {
    const error = canOccupy(state, object, operation.x, operation.z, item.id);
    if (error) return { ok: false, error };
    const items = state.items.map((entry) =>
      entry.id === item.id ? { ...entry, x: operation.x, z: operation.z, rotation: operation.rotation } : entry,
    );
    return { ok: true, inventory, state: { ...state, version: state.version + 1, items } };
  }
  // store: back to the inventory (growth restarts when replanted, as with a real plant).
  const nextInventory = new Map(inventory);
  nextInventory.set(object.slug, (nextInventory.get(object.slug) ?? 0) + 1);
  return {
    ok: true,
    inventory: nextInventory,
    state: { ...state, version: state.version + 1, items: state.items.filter((entry) => entry.id !== item.id) },
  };
}

/** Opens zones reached by the number of completed missions (never closes one). */
export function withUnlockedZones(state: GardenState, completedMissions: number): GardenState {
  const unlocked = unlockedZonesFor(completedMissions);
  const merged = ZONES.map((zone) => zone.id).filter((id) => unlocked.includes(id) || state.unlockedZones.includes(id));
  if (merged.length === state.unlockedZones.length) return state;
  return { ...state, version: state.version + 1, unlockedZones: merged };
}
