/**
 * Domain types shared by the Hawae Bloom app and its backend.
 * Pure data: no React, no native module, no I/O.
 */

/** Life stages a user can voluntarily follow. They overlap and are never inferred. */
export const LIFE_STAGES = [
  "adolescence",
  "reproductive",
  "fertility",
  "pregnancy",
  "postpartum",
  "perimenopause",
  "menopause",
] as const;
export type LifeStage = (typeof LIFE_STAGES)[number];

/** Optional, self-declared. Never used to infer a life stage or a diagnosis. */
export const AGE_RANGES = ["13-17", "18-24", "25-34", "35-44", "45-54", "55+"] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

/** Topics a user can opt out of: missions on these topics are never offered. */
export const SENSITIVE_TOPICS = [
  "sexuality",
  "contraception",
  "fertility",
  "pregnancy",
  "pregnancy_loss",
  "mental_health",
  "nutrition_weight",
] as const;
export type SensitiveTopic = (typeof SENSITIVE_TOPICS)[number];

export const MISSION_CATEGORIES = [
  "body_awareness",
  "menstrual_health",
  "emotional_wellness",
  "prevention",
  "lifestyle",
  "reproductive_health",
  "pregnancy",
  "postpartum",
  "perimenopause",
  "menopause",
] as const;
export type MissionCategory = (typeof MISSION_CATEGORIES)[number];

/** Profile data the gamification layer may use: eligibility flags only, never health records. */
export type EligibilityProfile = {
  lifeStages: LifeStage[];
  ageRange?: AgeRange;
  optOutTopics: SensitiveTopic[];
  /** Categories the user prefers (weighting only, never exclusion). */
  preferredCategories: MissionCategory[];
  /** Personalisation consent: without it, only general missions are offered. */
  personalisationConsent: boolean;
};

// ---------------------------------------------------------------------------
// Education content
// ---------------------------------------------------------------------------

export type ReviewStatus = "draft" | "in_review" | "approved" | "published" | "archived";

/** Languages of education contents; each language version is reviewed separately. */
export type ContentLanguage = "fr" | "ar" | "en" | "aeb";
export const CONTENT_LANGUAGES: ContentLanguage[] = ["fr", "ar", "en", "aeb"];
export type Jurisdiction = "INT" | "TN" | "FR";

export type Reference = { organisation: string; title: string; url: string; year?: number };

export type EducationContent = {
  slug: string;
  version: number;
  title: string;
  category: MissionCategory;
  /** Who the content is written for (shown to reviewers). */
  targetPopulation: string;
  summary: string;
  sections: { heading: string; body: string }[];
  /** Warning signs and care-seeking guidance, shown prominently when present. */
  warningSigns?: string[];
  references: Reference[];
  jurisdictions: Jurisdiction[];
  author: string;
  reviewer?: string;
  /** ISO date of the medical validation. */
  validatedAt?: string;
  /** ISO date after which the content must be reviewed again (missions stop being offered). */
  reviewDueAt: string;
  status: ReviewStatus;
  /** Defaults to French, the reference language. */
  language?: ContentLanguage;
};

// ---------------------------------------------------------------------------
// Missions
// ---------------------------------------------------------------------------

export type CompletionCriteria =
  | { type: "read"; minSeconds: number }
  | { type: "quiz"; questions: QuizQuestion[]; minCorrect: number }
  | { type: "self_report"; prompt: string };

export type QuizQuestion = {
  id: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
};

export type MissionEligibility = {
  /** The mission is offered only if the user follows at least one of these stages. Empty = everyone. */
  lifeStagesAny: LifeStage[];
  /** Optional age restriction (only applied when the user declared an age range). */
  ageRanges?: AgeRange[];
  /** Topic covered: users who opted out of it never get the mission. */
  topic?: SensitiveTopic;
  /** Missions that require the personalisation consent (they rely on life-stage flags). */
  requiresPersonalisation: boolean;
};

export type MissionStatus = "draft" | "published" | "archived";

export type Mission = {
  slug: string;
  category: MissionCategory;
  title: string;
  /** Educational objective, shown before accepting. */
  objective: string;
  contentSlug: string;
  eligibility: MissionEligibility;
  /** Days before the same mission can be offered again after completion. */
  cooldownDays: number;
  completion: CompletionCriteria;
  /** Collection whose items this mission favours (decorative, never health-related). */
  collectionAffinity?: CollectionSlug;
  status: MissionStatus;
};

export type MissionState = "AVAILABLE" | "OFFERED" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED" | "EXPIRED";

export type MissionHistoryEntry = {
  missionSlug: string;
  state: MissionState;
  /** ISO date-time of the last transition. */
  at: string;
};

// ---------------------------------------------------------------------------
// Garden, rewards, collections
// ---------------------------------------------------------------------------

export const RARITIES = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof RARITIES)[number];

export type ObjectKind =
  "seed" | "flower" | "plant" | "tree" | "animal" | "decoration" | "fountain" | "structure" | "special";

export type CollectionSlug = "bloom" | "mother" | "renewal" | "wisdom" | "first_steps";

export type ZoneId = "meadow" | "orchard" | "pond" | "grove" | "terrace";

/** Procedural 3D description: the app builds the mesh from it (no heavy asset files). */
/**
 * Procedural model description. `form` picks a recognisable silhouette (a
 * lavender spike, an olive tree, a hoopoe…); without it a generic model is drawn.
 */
export type ObjectShape =
  | {
      type: "flower";
      petals: number;
      petalColor: string;
      centerColor: string;
      height: number;
      form?: "daisy" | "spike" | "cup" | "sunflower" | "rose" | "iris";
    }
  | {
      type: "tree";
      crown: "round" | "cone" | "blossom";
      crownColor: string;
      trunkColor: string;
      height: number;
      form?: "olive" | "fig" | "citrus" | "orange-blossom" | "weeping";
      fruitColor?: string;
    }
  | {
      type: "plant";
      leaves: number;
      color: string;
      height: number;
      form?: "mint" | "sage" | "rosemary" | "jasmine" | "bougainvillea" | "climbing-rose";
    }
  | { type: "animal"; species: "butterfly" | "bird" | "rabbit"; color: string; form?: "tit" | "hoopoe" }
  | {
      type: "structure";
      model: "bench" | "fountain" | "bridge" | "pond" | "gazebo" | "lantern" | "arch" | "birdbath";
      color: string;
    }
  | { type: "seed"; color: string };

export type GardenObject = {
  slug: string;
  name: string;
  description: string;
  kind: ObjectKind;
  rarity: Rarity;
  collection?: CollectionSlug;
  /** Zones where the object can be placed. */
  zones: ZoneId[];
  /** Number of growth stages for living objects (1 = no growth). */
  growthStages: number;
  /** For seeds: the plant they grow into. */
  growsInto?: string;
  /** How many copies a user can usefully own (duplicates beyond are replaced by alternatives). */
  maxCopies: number;
  shape: ObjectShape;
};

export type Collection = {
  slug: CollectionSlug;
  name: string;
  description: string;
};

export type RewardConfig = {
  rarityWeights: Record<Rarity, number>;
};

export const DEFAULT_REWARD_CONFIG: RewardConfig = {
  rarityWeights: { common: 60, rare: 25, epic: 12, legendary: 3 },
};
