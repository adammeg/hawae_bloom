import type { AgeRange, EligibilityProfile, LifeStage, MissionCategory, SensitiveTopic } from "./types";
import { LIFE_STAGES } from "./types";

/**
 * LifeStage Engine.
 *
 * - Stages come only from what the user chose (or confirmed): they are never
 *   inferred from age, behaviour or any health record.
 * - Stages overlap (e.g. "fertility" and "reproductive", or "postpartum" and
 *   "fertility").
 * - Suggestions may be derived from what the user already told the app (her
 *   care mode), but are only applied when she confirms them.
 */

export type LifeStageInfo = {
  stage: LifeStage;
  label: string;
  description: string;
  /** Mission categories this stage opens (in addition to the general ones). */
  categories: MissionCategory[];
  /** Topic covered by the stage: opting out of it hides the stage's missions. */
  topic?: SensitiveTopic;
};

export const LIFE_STAGE_INFO: Record<LifeStage, LifeStageInfo> = {
  adolescence: {
    stage: "adolescence",
    label: "Adolescence et santé reproductive",
    description: "Premières règles, puberté, consentement, prévention.",
    categories: ["menstrual_health", "body_awareness", "prevention"],
  },
  reproductive: {
    stage: "reproductive",
    label: "Vie reproductive",
    description: "Cycle, contraception, prévention et dépistages.",
    categories: ["menstrual_health", "reproductive_health", "prevention"],
  },
  fertility: {
    stage: "fertility",
    label: "Fertilité et projet de grossesse",
    description: "Préconception, fertilité, parcours de PMA.",
    categories: ["reproductive_health"],
    topic: "fertility",
  },
  pregnancy: {
    stage: "pregnancy",
    label: "Grossesse",
    description: "Suivi par semaine, examens prénataux, signes d'alerte.",
    categories: ["pregnancy"],
    topic: "pregnancy",
  },
  postpartum: {
    stage: "postpartum",
    label: "Post-partum",
    description: "Récupération, périnée, alimentation du bébé, bien-être émotionnel.",
    categories: ["postpartum"],
  },
  perimenopause: {
    stage: "perimenopause",
    label: "Périménopause",
    description: "Transition hormonale, cycles irréguliers, bouffées de chaleur, sommeil.",
    categories: ["perimenopause"],
  },
  menopause: {
    stage: "menopause",
    label: "Ménopause et post-ménopause",
    description: "Santé osseuse et cardiovasculaire, symptômes génito-urinaires, bien-être.",
    categories: ["menopause"],
  },
};

export function isLifeStage(value: unknown): value is LifeStage {
  return typeof value === "string" && (LIFE_STAGES as readonly string[]).includes(value);
}

/** Normalises a user selection: known stages only, no duplicates, stable order. */
export function normaliseLifeStages(values: readonly unknown[]): LifeStage[] {
  const selected = new Set(values.filter(isLifeStage));
  return LIFE_STAGES.filter((stage) => selected.has(stage));
}

/**
 * Suggestions from what the user already told the app. They are proposals
 * only: the caller must ask for confirmation before saving them.
 */
export function suggestLifeStages(context: {
  careMode?: "cycle" | "pregnancy" | "pma";
  deliveredAt?: string | null;
}): LifeStage[] {
  if (context.deliveredAt) return ["postpartum"];
  if (context.careMode === "pregnancy") return ["pregnancy"];
  if (context.careMode === "pma") return ["fertility"];
  if (context.careMode === "cycle") return ["reproductive"];
  return [];
}

/** Life stages actually used for eligibility, after consent and opt-outs. */
export function effectiveLifeStages(profile: EligibilityProfile): LifeStage[] {
  if (!profile.personalisationConsent) return [];
  return profile.lifeStages.filter((stage) => {
    const topic = LIFE_STAGE_INFO[stage].topic;
    return !topic || !profile.optOutTopics.includes(topic);
  });
}

/** Transition offered after the user confirms a birth: pregnancy is replaced by postpartum, other interests are kept. */
export function transitionToPostpartum(stages: readonly LifeStage[]): LifeStage[] {
  return normaliseLifeStages([...stages.filter((stage) => stage !== "pregnancy"), "postpartum"]);
}

/** Transition offered once the user confirms a pregnancy: pregnancy is added, other interests are kept. */
export function transitionToPregnancy(stages: readonly LifeStage[]): LifeStage[] {
  return normaliseLifeStages([...stages, "pregnancy"]);
}

/** Transition offered once the user confirms the menopause: it replaces perimenopause. */
export function transitionToMenopause(stages: readonly LifeStage[]): LifeStage[] {
  return normaliseLifeStages([...stages.filter((stage) => stage !== "perimenopause"), "menopause"]);
}

/** Age ranges are only used to adapt wording (e.g. adolescence), never to infer a stage. */
export function isMinor(ageRange: AgeRange | undefined): boolean {
  return ageRange === "13-17";
}
