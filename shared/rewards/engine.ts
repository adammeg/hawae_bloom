import { pickOne, pickWeighted, type Rng } from "../random";
import {
  DEFAULT_REWARD_CONFIG,
  RARITIES,
  type CollectionSlug,
  type GardenObject,
  type Rarity,
  type RewardConfig,
} from "../types";

/**
 * Reward Engine: rarity draw, duplicate handling and alternatives.
 *
 * - Rarity probabilities are configurable (backend table `reward_config`).
 * - An object the user already owns at its useful maximum is never given
 *   again: another object of the same rarity is chosen, then a neighbouring
 *   rarity, then an alternative reward (seed packet or educational reward).
 * - The draw is pure and seedable; atomicity and idempotency are enforced by
 *   the backend transaction that records it.
 * - Rewards are never sold and never depend on any health value.
 */

export type RewardOutcome =
  | { type: "object"; objectSlug: string; rarity: Rarity; duplicateAvoided: boolean }
  | { type: "educational"; reason: "collection_complete" };

export type Ownership = ReadonlyMap<string, number>;

const RARITY_FALLBACK: Record<Rarity, Rarity[]> = {
  common: ["common", "rare", "epic", "legendary"],
  rare: ["rare", "common", "epic", "legendary"],
  epic: ["epic", "rare", "legendary", "common"],
  legendary: ["legendary", "epic", "rare", "common"],
};

export function validateRewardConfig(config: RewardConfig): string[] {
  const errors: string[] = [];
  for (const rarity of RARITIES) {
    const weight = config.rarityWeights[rarity];
    if (!Number.isFinite(weight) || weight < 0) errors.push(`Poids invalide pour ${rarity}`);
  }
  const total = RARITIES.reduce((sum, rarity) => sum + (config.rarityWeights[rarity] || 0), 0);
  if (total <= 0) errors.push("La somme des poids doit être positive");
  return errors;
}

export function drawRarity(rng: Rng, config: RewardConfig = DEFAULT_REWARD_CONFIG): Rarity {
  return pickWeighted(rng, RARITIES, (rarity) => config.rarityWeights[rarity]) ?? "common";
}

function available(objects: readonly GardenObject[], owned: Ownership): GardenObject[] {
  return objects.filter((object) => (owned.get(object.slug) ?? 0) < object.maxCopies);
}

/**
 * Draws a reward. `affinity` favours (×3) the items of a collection linked to
 * the mission, without making other items impossible.
 */
export function drawReward(
  rng: Rng,
  catalogue: readonly GardenObject[],
  owned: Ownership,
  options: { config?: RewardConfig; affinity?: CollectionSlug; rewardable?: (object: GardenObject) => boolean } = {},
): RewardOutcome {
  const rewardable = catalogue
    .filter((object) => object.kind !== "seed" || object.growsInto)
    .filter(options.rewardable ?? (() => true));
  const rolled = drawRarity(rng, options.config);
  let duplicateAvoided = false;
  for (const rarity of RARITY_FALLBACK[rolled]) {
    const ofRarity = rewardable.filter((object) => object.rarity === rarity);
    const candidates = available(ofRarity, owned);
    if (candidates.length < ofRarity.length) duplicateAvoided = true;
    const chosen = pickWeighted(rng, candidates, (object) =>
      options.affinity && object.collections?.includes(options.affinity) ? 3 : 1,
    );
    if (chosen)
      return {
        type: "object",
        objectSlug: chosen.slug,
        rarity: chosen.rarity,
        duplicateAvoided: duplicateAvoided || rarity !== rolled,
      };
  }
  return { type: "educational", reason: "collection_complete" };
}

/**
 * Profile-completion rewards: always a common decorative item, whatever the
 * section. Sensitive sections are never rewarded more than ordinary ones.
 */
export function drawProfileReward(rng: Rng, catalogue: readonly GardenObject[], owned: Ownership): RewardOutcome {
  const decorative = available(
    catalogue.filter((object) => object.rarity === "common" && object.kind !== "seed"),
    owned,
  );
  const chosen = pickOne(rng, decorative);
  return chosen
    ? { type: "object", objectSlug: chosen.slug, rarity: chosen.rarity, duplicateAvoided: false }
    : { type: "educational", reason: "collection_complete" };
}

export type CollectionProgress = { slug: CollectionSlug; owned: number; total: number; complete: boolean };

export function collectionProgress(catalogue: readonly GardenObject[], owned: Ownership): CollectionProgress[] {
  const bySlug = new Map<CollectionSlug, { owned: number; total: number }>();
  for (const object of catalogue) {
    for (const collection of object.collections ?? []) {
      const entry = bySlug.get(collection) ?? { owned: 0, total: 0 };
      entry.total += 1;
      if ((owned.get(object.slug) ?? 0) > 0) entry.owned += 1;
      bySlug.set(collection, entry);
    }
  }
  return [...bySlug.entries()].map(([slug, value]) => ({ slug, ...value, complete: value.owned === value.total }));
}
