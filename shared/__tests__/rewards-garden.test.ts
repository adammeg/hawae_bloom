import { GARDEN_OBJECTS, GARDEN_OBJECTS_BY_SLUG, isRewardable } from "../catalog";
import {
  applyGardenOperation,
  createGarden,
  growthStage,
  unlockedZonesFor,
  withUnlockedZones,
  ZONES,
  type GardenState,
} from "../garden/engine";
import { effectiveLifeStages, normaliseLifeStages, suggestLifeStages, transitionToPostpartum } from "../life-stages";
import { createRng } from "../random";
import { collectionProgress, drawProfileReward, drawRarity, drawReward, validateRewardConfig } from "../rewards/engine";
import { DEFAULT_REWARD_CONFIG, type Rarity } from "../types";

const NOW = new Date("2026-12-19T10:00:00.000Z");

describe("life stage engine", () => {
  it("keeps overlapping stages in a stable order, without duplicates", () => {
    expect(normaliseLifeStages(["menopause", "fertility", "menopause", "unknown"])).toEqual(["fertility", "menopause"]);
  });

  it("only suggests stages from what the user told the app", () => {
    expect(suggestLifeStages({ careMode: "pregnancy" })).toEqual(["pregnancy"]);
    expect(suggestLifeStages({ careMode: "pma" })).toEqual(["fertility"]);
    expect(suggestLifeStages({})).toEqual([]);
  });

  it("moves from pregnancy to postpartum while keeping other interests", () => {
    expect(transitionToPostpartum(["pregnancy", "fertility"])).toEqual(["fertility", "postpartum"]);
  });

  it("ignores stages without consent and stages whose topic was opted out", () => {
    const base = { lifeStages: ["pregnancy", "menopause"] as const, optOutTopics: [], preferredCategories: [] };
    expect(effectiveLifeStages({ ...base, lifeStages: [...base.lifeStages], personalisationConsent: false })).toEqual(
      [],
    );
    expect(
      effectiveLifeStages({
        ...base,
        lifeStages: [...base.lifeStages],
        personalisationConsent: true,
        optOutTopics: ["pregnancy"],
      }),
    ).toEqual(["menopause"]);
  });
});

describe("reward engine", () => {
  it("validates the configuration", () => {
    expect(validateRewardConfig(DEFAULT_REWARD_CONFIG)).toEqual([]);
    expect(
      validateRewardConfig({ rarityWeights: { common: -1, rare: 0, epic: 0, legendary: 0 } }).length,
    ).toBeGreaterThan(0);
  });

  it("follows the configured rarity distribution (60 / 25 / 12 / 3)", () => {
    const rng = createRng(2026);
    const counts: Record<Rarity, number> = { common: 0, rare: 0, epic: 0, legendary: 0 };
    const draws = 20_000;
    for (let index = 0; index < draws; index += 1) counts[drawRarity(rng)] += 1;
    expect(counts.common / draws).toBeCloseTo(0.6, 1);
    expect(counts.rare / draws).toBeCloseTo(0.25, 1);
    expect(counts.epic / draws).toBeCloseTo(0.12, 1);
    expect(counts.legendary / draws).toBeGreaterThan(0.015);
    expect(counts.legendary / draws).toBeLessThan(0.045);
  });

  it("never gives an object beyond its useful number of copies", () => {
    const rng = createRng(11);
    const owned = new Map<string, number>();
    for (let index = 0; index < 400; index += 1) {
      const reward = drawReward(rng, GARDEN_OBJECTS, owned, { rewardable: isRewardable });
      if (reward.type !== "object") break;
      owned.set(reward.objectSlug, (owned.get(reward.objectSlug) ?? 0) + 1);
    }
    for (const [slug, count] of owned) expect(count).toBeLessThanOrEqual(GARDEN_OBJECTS_BY_SLUG.get(slug)!.maxCopies);
  });

  it("falls back to an educational reward once everything is owned", () => {
    const owned = new Map(GARDEN_OBJECTS.map((object) => [object.slug, object.maxCopies]));
    expect(drawReward(createRng(1), GARDEN_OBJECTS, owned, { rewardable: isRewardable })).toEqual({
      type: "educational",
      reason: "collection_complete",
    });
  });

  it("never gives grown plants directly (they come from seeds)", () => {
    const rng = createRng(5);
    for (let index = 0; index < 500; index += 1) {
      const reward = drawReward(rng, GARDEN_OBJECTS, new Map(), { rewardable: isRewardable });
      if (reward.type === "object") expect(["poppy", "sunflower"]).not.toContain(reward.objectSlug);
    }
  });

  it("gives the same common reward tier for every profile section", () => {
    const reward = drawProfileReward(createRng(9), GARDEN_OBJECTS, new Map());
    expect(reward.type === "object" && reward.rarity).toBe("common");
  });

  it("tracks collection progress, an object counting in each of its collections", () => {
    const progress = collectionProgress(GARDEN_OBJECTS, new Map([["flower_royal_peony", 1]]));
    for (const slug of ["bloom", "spring"]) {
      const entry = progress.find((item) => item.slug === slug)!;
      expect(entry.owned).toBe(1);
      expect(entry.complete).toBe(false);
    }
    expect(progress.find((item) => item.slug === "wisdom")!.owned).toBe(0);
  });
});

describe("garden engine", () => {
  it("creates the same garden from the same seed", () => {
    expect(createGarden(123, GARDEN_OBJECTS, NOW)).toEqual(createGarden(123, GARDEN_OBJECTS, NOW));
  });

  it("creates distinctive gardens for different users", () => {
    const signatures = new Set(
      Array.from({ length: 30 }, (_, index) => JSON.stringify(createGarden(1000 + index, GARDEN_OBJECTS, NOW))),
    );
    expect(signatures.size).toBe(30);
  });

  it("starts with one tree, a few flowers, one decoration, the meadow open and other zones locked", () => {
    const garden = createGarden(77, GARDEN_OBJECTS, NOW);
    const kinds = garden.items.map((item) => GARDEN_OBJECTS_BY_SLUG.get(item.objectSlug)!.kind);
    expect(kinds.filter((kind) => kind === "tree")).toHaveLength(1);
    expect(kinds.filter((kind) => kind === "flower").length).toBeGreaterThanOrEqual(2);
    expect(kinds.filter((kind) => kind === "decoration" || kind === "structure")).toHaveLength(1);
    expect(garden.unlockedZones).toEqual(["meadow"]);
    expect(ZONES.length).toBeGreaterThan(1);
  });

  const inventory = () =>
    new Map([
      ["daisy", 1],
      ["poppy-seeds", 1],
      ["garden-bench", 1],
    ]);
  const empty = (): GardenState => ({ ...createGarden(5, GARDEN_OBJECTS, NOW), items: [] });

  it("places an object from the inventory in an open zone", () => {
    const result = applyGardenOperation(
      empty(),
      inventory(),
      { type: "place", itemId: "a", objectSlug: "daisy", x: 4, z: 4, rotation: 0 },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.inventory.get("daisy")).toBe(0);
      expect(result.state.version).toBe(empty().version + 1);
    }
  });

  it("refuses locked zones, occupied cells, wrong zones and missing items", () => {
    const state = empty();
    const place = (patch: Partial<{ objectSlug: string; x: number; z: number }>, inv = inventory()) =>
      applyGardenOperation(
        state,
        inv,
        { type: "place", itemId: "a", objectSlug: "daisy", x: 4, z: 4, rotation: 0, ...patch },
        GARDEN_OBJECTS_BY_SLUG,
        NOW,
      );
    expect(place({ x: 0, z: 0 }).ok).toBe(false); // orchard locked
    expect(place({}, new Map()).ok).toBe(false); // not in inventory
    expect(place({ x: 20 }).ok).toBe(false); // outside
    const placed = place({});
    if (!placed.ok) throw new Error("setup");
    const again = applyGardenOperation(
      placed.state,
      new Map([["garden-bench", 1]]),
      { type: "place", itemId: "b", objectSlug: "garden-bench", x: 4, z: 4, rotation: 0 },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(again.ok).toBe(false); // occupied
  });

  it("plants a seed as the plant it grows into", () => {
    const result = applyGardenOperation(
      empty(),
      inventory(),
      { type: "place", itemId: "s", objectSlug: "poppy-seeds", x: 5, z: 5, rotation: 0 },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(result.ok && result.state.items[0]!.objectSlug).toBe("poppy");
  });

  it("moves and stores items, returning them to the inventory", () => {
    const placed = applyGardenOperation(
      empty(),
      inventory(),
      { type: "place", itemId: "a", objectSlug: "garden-bench", x: 4, z: 4, rotation: 0 },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    if (!placed.ok) throw new Error("setup");
    const moved = applyGardenOperation(
      placed.state,
      placed.inventory,
      { type: "move", itemId: "a", x: 6, z: 6, rotation: 90 },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(moved.ok && moved.state.items[0]).toMatchObject({ x: 6, z: 6, rotation: 90 });
    if (!moved.ok) throw new Error("move");
    const stored = applyGardenOperation(
      moved.state,
      moved.inventory,
      { type: "store", itemId: "a" },
      GARDEN_OBJECTS_BY_SLUG,
      NOW,
    );
    expect(stored.ok && stored.state.items).toEqual([]);
    expect(stored.ok && stored.inventory.get("garden-bench")).toBe(1);
  });

  it("grows plants one stage per day, up to their last stage", () => {
    const item = { id: "a", objectSlug: "damask-rose", x: 4, z: 4, rotation: 0 as const, plantedAt: NOW.toISOString() };
    const rose = GARDEN_OBJECTS_BY_SLUG.get("damask-rose");
    expect(growthStage(item, rose, NOW)).toBe(0);
    expect(growthStage(item, rose, new Date(NOW.getTime() + 2 * 86_400_000))).toBe(2);
    expect(growthStage(item, rose, new Date(NOW.getTime() + 30 * 86_400_000))).toBe(3);
  });

  it("opens zones with engagement and never closes them", () => {
    expect(unlockedZonesFor(3)).toEqual(["meadow", "orchard"]);
    const opened = withUnlockedZones(createGarden(1, GARDEN_OBJECTS, NOW), 8);
    expect(opened.unlockedZones).toEqual(["meadow", "orchard", "grove"]);
    expect(withUnlockedZones(opened, 0).unlockedZones).toEqual(["meadow", "orchard", "grove"]);
  });
});
