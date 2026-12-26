import {
  ALL_GARDEN_OBJECTS,
  COLLECTIONS,
  GARDEN_OBJECTS,
  GARDEN_OBJECTS_BY_SLUG,
  inCatalogue,
  isRewardable,
  LEGACY_OBJECTS,
  WELCOME_OBJECT,
} from "../catalog";
import { seasonOn } from "../day";
import { createGarden } from "../garden/engine";
import { createRng } from "../random";
import { drawProfileReward, drawReward } from "../rewards/engine";

/** Collections of the reference schema v2 (sg_collection_assets). */
const V2_COLLECTIONS: Record<string, string[]> = {
  spring: ["flower_joyful_sunflower", "flower_royal_peony", "season_spring_star"],
  mother: ["flower_eternal_rose", "animal_gentle_rabbit", "decor_rose_pergola"],
  wisdom: ["tree_of_life", "plant_moon_fern", "special_wish_stone"],
  moonlight: ["tree_moonlight_tree", "special_moon_crystal", "flower_celestial_lily"],
  bloom: ["flower_royal_peony", "decor_floral_arch", "animal_crystal_butterfly"],
  renewal: ["plant_floating_lotus", "tree_gentle_magnolia", "seed_life_pouch"],
};

const NOW = new Date("2026-12-19T10:00:00Z");

describe("Secret Garden catalogue v2", () => {
  it("holds the 52 objects of the reference schema and our 12 additions, with unique identifiers", () => {
    expect(GARDEN_OBJECTS).toHaveLength(52 + 12);
    expect(new Set(ALL_GARDEN_OBJECTS.map((object) => object.slug)).size).toBe(ALL_GARDEN_OBJECTS.length);
  });

  it("follows the curated collections of the reference schema", () => {
    expect(COLLECTIONS.map((collection) => collection.slug).sort()).toEqual(Object.keys(V2_COLLECTIONS).sort());
    for (const [slug, members] of Object.entries(V2_COLLECTIONS)) {
      const actual = GARDEN_OBJECTS.filter((object) => object.collections?.includes(slug as never)).map((o) => o.slug);
      expect(actual.sort()).toEqual([...members].sort());
    }
  });

  it("lets every object be placed in the meadow, open from the start", () => {
    for (const object of GARDEN_OBJECTS) expect(object.zones).toContain("meadow");
  });

  it("starts gardens with starter objects only, and gives a catalogue object as welcome gift", () => {
    const garden = createGarden(42, GARDEN_OBJECTS, NOW);
    for (const item of garden.items) expect(GARDEN_OBJECTS_BY_SLUG.get(item.objectSlug)?.starter).toBe(true);
    expect(inCatalogue(GARDEN_OBJECTS_BY_SLUG.get(WELCOME_OBJECT)!)).toBe(true);
  });

  it("never gives a retired object, but keeps it known for the gardens that own it", () => {
    expect(LEGACY_OBJECTS).toHaveLength(38);
    for (const object of LEGACY_OBJECTS) {
      expect(isRewardable(object, NOW)).toBe(false);
      expect(GARDEN_OBJECTS_BY_SLUG.get(object.slug)).toBe(object);
    }
    for (let seed = 0; seed < 200; seed += 1) {
      const reward = drawReward(createRng(seed), ALL_GARDEN_OBJECTS, new Map(), {
        rewardable: (o) => isRewardable(o, NOW),
      });
      if (reward.type === "object") expect(GARDEN_OBJECTS_BY_SLUG.get(reward.objectSlug)?.retired).toBeFalsy();
    }
  });

  it("gives seasonal objects only in their season, in Tunis time", () => {
    const star = GARDEN_OBJECTS_BY_SLUG.get("season_spring_star")!;
    const globe = GARDEN_OBJECTS_BY_SLUG.get("season_winter_snow_globe")!;
    expect(seasonOn(new Date("2027-04-10T12:00:00Z"))).toBe("spring");
    expect(isRewardable(star, new Date("2027-04-10T12:00:00Z"))).toBe(true);
    expect(isRewardable(star, NOW)).toBe(false);
    expect(isRewardable(globe, NOW)).toBe(true);
    // 31 August 23:30 UTC is already 1 September in Tunis: autumn.
    expect(seasonOn(new Date("2026-08-31T23:30:00Z"))).toBe("autumn");
    const rewardable = GARDEN_OBJECTS.filter((object) => isRewardable(object, NOW));
    for (let seed = 0; seed < 200; seed += 1) {
      const profile = drawProfileReward(createRng(seed), rewardable, new Map());
      if (profile.type === "object")
        expect(GARDEN_OBJECTS_BY_SLUG.get(profile.objectSlug)?.season ?? "winter").toBe("winter");
    }
  });
});
