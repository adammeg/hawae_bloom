import { addDays, daysBetween, fromIsoDate, toIsoDate } from "@/src/lib/dates";
import type { CycleSettings } from "@/src/state/cycle-context";
import { tCycle } from "@/src/i18n/texts/cycle";

export type PregnancyProgress = {
  gestationalDays: number;
  weeks: number;
  extraDays: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate: Date;
  /** Beyond 42 weeks of amenorrhoea: the dating is most likely out of date (birth, loss…). */
  beyondTerm: boolean;
};

/**
 * Term of a pregnancy without particularity: 41 SA (287 days after the first
 * day of the last period), the convention of the practice. Validated by the
 * medical lead on 20/12/2026.
 */
export const TERM_DAYS = 41 * 7;

/**
 * Situation reported by the care team, only as the patient chooses to enter it
 * (never inferred). It changes the usual delivery landmark.
 */
export type PregnancySituation = "standard" | "gdm_diet" | "gdm_insulin" | "fgr";
export const PREGNANCY_SITUATIONS: PregnancySituation[] = ["standard", "gdm_diet", "gdm_insulin", "fgr"];

/**
 * Usual delivery landmark per situation, in weeks of amenorrhoea. Validated by
 * the medical lead on 20/12/2026: 41 SA for a pregnancy without particularity,
 * 40 SA for gestational diabetes on diet, 39 SA on insulin, 37 to 38 SA for
 * fetal growth restriction. The care team always decides the actual date.
 */
export const DELIVERY_LANDMARK_WEEKS: Record<PregnancySituation, { from: number; to: number }> = {
  standard: { from: 41, to: 41 },
  gdm_diet: { from: 40, to: 40 },
  gdm_insulin: { from: 39, to: 39 },
  fgr: { from: 37, to: 38 },
};

export type DeliveryLandmark = { fromWeeks: number; toWeeks: number; from: Date; to: Date };

export function deliveryLandmark(lastPeriodStart: string, situation: PregnancySituation): DeliveryLandmark {
  const weeks = DELIVERY_LANDMARK_WEEKS[situation] ?? DELIVERY_LANDMARK_WEEKS.standard;
  return {
    fromWeeks: weeks.from,
    toWeeks: weeks.to,
    from: addDays(lastPeriodStart, weeks.from * 7),
    to: addDays(lastPeriodStart, weeks.to * 7),
  };
}

/** 42 SA + 6 days: the latest plausible gestational age. */
export const MAX_GESTATIONAL_DAYS = 42 * 7 + 6;

export function pregnancyProgress(lastPeriodStart: string, today = new Date()): PregnancyProgress {
  const gestationalDays = Math.max(0, daysBetween(fromIsoDate(lastPeriodStart), today));
  const weeks = Math.floor(gestationalDays / 7);
  const extraDays = gestationalDays % 7;
  const trimester: 1 | 2 | 3 = gestationalDays < 14 * 7 ? 1 : gestationalDays < 28 * 7 ? 2 : 3;
  return {
    gestationalDays,
    weeks,
    extraDays,
    trimester,
    estimatedDueDate: addDays(lastPeriodStart, TERM_DAYS),
    beyondTerm: gestationalDays > MAX_GESTATIONAL_DAYS,
  };
}

/**
 * Validates the first day of the last menstrual period used to date a
 * pregnancy. Returns an error message, or null when the date is plausible.
 * Shared by onboarding and the follow-up screen so both apply the same rule.
 */
export function pregnancyLmpError(lastPeriodStart: Date | null, today = new Date()): string | null {
  if (!lastPeriodStart) return tCycle("lmpMissing");
  const days = daysBetween(lastPeriodStart, today);
  if (days < 0) return tCycle("lmpFuture");
  if (days > MAX_GESTATIONAL_DAYS) return tCycle("lmpBeyond");
  return null;
}

export function derivePmaStage(
  settings: Pick<CycleSettings, "pmaTimelineEnabled" | "pmaTreatmentStart" | "pmaProcedureDate" | "pmaResultDate">,
  today = new Date(),
): 1 | 2 | 3 | 4 | 5 | 6 {
  if (!settings.pmaTimelineEnabled) return 1;
  const current = toIsoDate(today);
  if (current < settings.pmaTreatmentStart) return 2;
  if (current < settings.pmaProcedureDate) return 3;
  if (current === settings.pmaProcedureDate) return 4;
  if (current < settings.pmaResultDate) return 5;
  return 6;
}

export function isChronologicalProtocol(treatmentStart: string, procedureDate: string, resultDate: string): boolean {
  return treatmentStart <= procedureDate && procedureDate <= resultDate;
}
