import { dayIn } from "../day";
import { effectiveLifeStages } from "../life-stages";
import { pickWeighted, type Rng } from "../random";
import type { EducationContent, EligibilityProfile, Mission, MissionHistoryEntry, MissionState } from "../types";

/**
 * Mission Engine: eligibility, safety exclusions, cooldowns, random selection
 * and the mission state machine. Selection is random only among missions that
 * passed every filter; each filter reports why a mission was excluded so the
 * behaviour is testable and auditable.
 */

export type MissionEngineConfig = {
  /** Days a skipped mission is not offered again (no penalty, just variety). */
  skipCooldownDays: number;
  /** Number of most recent offers that cannot be offered again immediately… */
  recentOfferWindow: number;
  /** …within this many days (after that, they can come back). */
  recentOfferDays: number;
  /** Weight multiplier for categories the user prefers. */
  preferredCategoryWeight: number;
  /** Offers allowed per day (daily mission) and per week (extra missions). */
  dailyLimit: number;
  weeklyExtraLimit: number;
  /** Development only: offer content not yet medically reviewed. */
  allowUnreviewedContent: boolean;
};

export const DEFAULT_MISSION_CONFIG: MissionEngineConfig = {
  skipCooldownDays: 3,
  recentOfferWindow: 3,
  recentOfferDays: 2,
  preferredCategoryWeight: 2,
  dailyLimit: 1,
  weeklyExtraLimit: 3,
  allowUnreviewedContent: false,
};

export type ExclusionReason =
  | "not_published"
  | "content_missing"
  | "content_not_reviewed"
  | "content_review_overdue"
  | "requires_personalisation"
  | "life_stage_not_followed"
  | "age_range"
  | "topic_opted_out"
  | "cooldown"
  | "recently_skipped"
  | "recently_offered"
  | "already_active";

export type FilterResult = { eligible: Mission[]; excluded: { slug: string; reason: ExclusionReason }[] };

const DAY = 86_400_000;

function daysSince(iso: string, now: Date): number {
  return (now.getTime() - new Date(iso).getTime()) / DAY;
}

/** Content is usable when published (or approved in development) and not past its review date. */
export function contentUsability(
  content: EducationContent | undefined,
  now: Date,
  config: MissionEngineConfig,
): ExclusionReason | null {
  if (!content) return "content_missing";
  const reviewed = content.status === "published";
  if (!reviewed && !(config.allowUnreviewedContent && content.status !== "archived")) return "content_not_reviewed";
  if (reviewed && new Date(content.reviewDueAt).getTime() < now.getTime()) return "content_review_overdue";
  return null;
}

/** Steps 2–6 of the algorithm: published → eligibility → safety exclusions → cooldowns. */
export function filterMissions(
  missions: readonly Mission[],
  context: {
    profile: EligibilityProfile;
    contents: ReadonlyMap<string, EducationContent>;
    history: readonly MissionHistoryEntry[];
    now: Date;
    config?: MissionEngineConfig;
  },
): FilterResult {
  const config = context.config ?? DEFAULT_MISSION_CONFIG;
  const stages = effectiveLifeStages(context.profile);
  const eligible: Mission[] = [];
  const excluded: FilterResult["excluded"] = [];

  const latestBySlug = new Map<string, MissionHistoryEntry>();
  for (const entry of [...context.history].sort((a, b) => a.at.localeCompare(b.at)))
    latestBySlug.set(entry.missionSlug, entry);
  const recentOffers = [...context.history]
    .filter(
      (entry) =>
        entry.state === "OFFERED" ||
        entry.state === "SKIPPED" ||
        entry.state === "EXPIRED" ||
        entry.state === "AVAILABLE",
    )
    .filter((entry) => daysSince(entry.at, context.now) < config.recentOfferDays)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, config.recentOfferWindow)
    .map((entry) => entry.missionSlug);

  for (const mission of missions) {
    const reason = ((): ExclusionReason | null => {
      // 2. Published missions only.
      if (mission.status !== "published") return "not_published";
      const contentReason = contentUsability(context.contents.get(mission.contentSlug), context.now, config);
      if (contentReason) return contentReason;
      // 3. Eligibility.
      const rules = mission.eligibility;
      if (rules.requiresPersonalisation && !context.profile.personalisationConsent) return "requires_personalisation";
      if (rules.lifeStagesAny.length && !rules.lifeStagesAny.some((stage) => stages.includes(stage)))
        return "life_stage_not_followed";
      if (rules.ageRanges && context.profile.ageRange && !rules.ageRanges.includes(context.profile.ageRange))
        return "age_range";
      // 4. Safety exclusions: topics the user opted out of.
      if (rules.topic && context.profile.optOutTopics.includes(rules.topic)) return "topic_opted_out";
      // 5. Cooldowns and repetition.
      const latest = latestBySlug.get(mission.slug);
      if (latest) {
        if (latest.state === "ACCEPTED" || latest.state === "IN_PROGRESS" || latest.state === "OFFERED")
          return "already_active";
        if (latest.state === "COMPLETED" && daysSince(latest.at, context.now) < mission.cooldownDays) return "cooldown";
        if (latest.state === "SKIPPED" && daysSince(latest.at, context.now) < config.skipCooldownDays)
          return "recently_skipped";
      }
      if (recentOffers.includes(mission.slug)) return "recently_offered";
      return null;
    })();
    if (reason) excluded.push({ slug: mission.slug, reason });
    else eligible.push(mission);
  }
  return { eligible, excluded };
}

/** Steps 6–8: preferences only change weights (never exclude), then a random draw. */
export function selectMission(
  eligible: readonly Mission[],
  profile: EligibilityProfile,
  rng: Rng,
  config: MissionEngineConfig = DEFAULT_MISSION_CONFIG,
): Mission | undefined {
  return pickWeighted(rng, eligible, (mission) =>
    profile.preferredCategories.includes(mission.category) ? config.preferredCategoryWeight : 1,
  );
}

/** Daily / weekly offer limits (configurable; a skipped mission does not count). */
export function canOfferMission(
  history: readonly MissionHistoryEntry[],
  now: Date,
  kind: "daily" | "extra",
  config: MissionEngineConfig = DEFAULT_MISSION_CONFIG,
): boolean {
  const offers = history.filter((entry) => entry.state !== "SKIPPED" && entry.state !== "AVAILABLE");
  if (kind === "daily") {
    const today = dayIn(now);
    const offeredToday = new Set(
      offers.filter((entry) => dayIn(new Date(entry.at)) === today).map((entry) => entry.missionSlug),
    );
    return offeredToday.size < config.dailyLimit;
  }
  const weekAgo = now.getTime() - 7 * DAY;
  const thisWeek = new Set(
    offers.filter((entry) => new Date(entry.at).getTime() >= weekAgo).map((entry) => entry.missionSlug),
  );
  return thisWeek.size < config.dailyLimit * 7 + config.weeklyExtraLimit;
}

// ---------------------------------------------------------------------------
// State machine
// ---------------------------------------------------------------------------

export type MissionEvent = "offer" | "accept" | "start" | "complete" | "skip" | "postpone" | "expire";

const TRANSITIONS: Record<MissionState, Partial<Record<MissionEvent, MissionState>>> = {
  AVAILABLE: { offer: "OFFERED" },
  OFFERED: { accept: "ACCEPTED", skip: "SKIPPED", expire: "EXPIRED", postpone: "AVAILABLE" },
  ACCEPTED: { start: "IN_PROGRESS", complete: "COMPLETED", skip: "SKIPPED", expire: "EXPIRED", postpone: "AVAILABLE" },
  IN_PROGRESS: { complete: "COMPLETED", skip: "SKIPPED", expire: "EXPIRED", postpone: "AVAILABLE" },
  COMPLETED: {},
  SKIPPED: {},
  EXPIRED: {},
};

export class InvalidTransitionError extends Error {
  constructor(
    readonly from: MissionState,
    readonly event: MissionEvent,
  ) {
    super(`Transition « ${event} » impossible depuis l'état ${from}`);
    this.name = "InvalidTransitionError";
  }
}

export function transition(from: MissionState, event: MissionEvent): MissionState {
  const to = TRANSITIONS[from][event];
  if (!to) throw new InvalidTransitionError(from, event);
  return to;
}

export function isTerminal(state: MissionState): boolean {
  return state === "COMPLETED" || state === "SKIPPED" || state === "EXPIRED";
}

// ---------------------------------------------------------------------------
// Completion validation
// ---------------------------------------------------------------------------

export type CompletionProof =
  | { type: "read"; secondsSpent: number }
  | { type: "quiz"; answers: Record<string, number> }
  | { type: "self_report"; confirmed: boolean };

export type CompletionCheck = { valid: true } | { valid: false; reason: string };

/** Server-side validation of a completion. Never depends on any health value. */
export function validateCompletion(mission: Mission, proof: CompletionProof): CompletionCheck {
  const criteria = mission.completion;
  if (criteria.type !== proof.type) return { valid: false, reason: "Type de preuve incorrect" };
  if (criteria.type === "read" && proof.type === "read") {
    return proof.secondsSpent >= criteria.minSeconds
      ? { valid: true }
      : { valid: false, reason: "Lecture trop courte" };
  }
  if (criteria.type === "quiz" && proof.type === "quiz") {
    const correct = criteria.questions.filter(
      (question) => proof.answers[question.id] === question.correctIndex,
    ).length;
    return correct >= criteria.minCorrect ? { valid: true } : { valid: false, reason: "Pas assez de bonnes réponses" };
  }
  if (criteria.type === "self_report" && proof.type === "self_report") {
    return proof.confirmed ? { valid: true } : { valid: false, reason: "Action non confirmée" };
  }
  return { valid: false, reason: "Preuve invalide" };
}
