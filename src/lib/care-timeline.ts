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
 * medical lead on 20/12/2026, confirmed for HawaeMD and Bloom on 23/12/2026.
 */
export const TERM_DAYS = 41 * 7;

/**
 * Situation reported by the care team, only as the patient chooses to enter it
 * (never inferred). It changes the usual delivery landmark.
 */
export const PREGNANCY_SITUATIONS = [
  "standard",
  "gdm",
  "gdm_impact",
  "diabetes",
  "hypertension",
  "hypertension_chronic",
  "sga",
  "fgr",
  "twins_dc",
  "twins_mc",
  "twins_ma",
] as const;
export type PregnancySituation = (typeof PREGNANCY_SITUATIONS)[number];

const sa = (weeks: number, days = 0) => weeks * 7 + days;

/**
 * Usual delivery landmark per situation, in days of amenorrhoea, when nothing
 * else complicates the pregnancy. The care team always decides the actual date.
 *
 * Decided by the medical lead on 23/12/2026: 41 SA without complication, 40 SA for
 * gestational diabetes without repercussion, 39 SA with repercussion; CNGOF or
 * FIGO for the other situations. Read at the source on 23/12/2026:
 * - FIGO 2021, iatrogenic preterm birth, table 1 (doi 10.1002/ijgo.13857): 41 SA
 *   uncomplicated, 39 gestational hypertension, 38 chronic hypertension;
 * - CNGOF-SFD 7/12/2026 (doi 10.1016/j.gofs.2026.10.003): no routine planned birth at
 *   38-39 SA when gestational diabetes is controlled; 38-39 SA when it is not, or
 *   when macrosomia is suspected;
 * - CNGOF-SFD 2025 (doi 10.1016/j.gofs.2025.12.001): diabetes before pregnancy;
 * - FIGO 2021, fetal growth restriction (doi 10.1002/ijgo.13522), normal Doppler and
 *   fluid: 37-39 SA between the 3rd and 9th percentile, 36-38 SA below the 3rd;
 * - CNGOF 2026, twins (doi 10.1016/j.gofs.2026.01.005).
 * Pre-eclampsia is left out on purpose (FIGO: 34-37 SA): the hospital decides day by
 * day, and a date in the app would be misleading.
 */
export const DELIVERY_LANDMARK_DAYS: Record<PregnancySituation, { from: number; to: number }> = {
  standard: { from: TERM_DAYS, to: TERM_DAYS },
  gdm: { from: sa(40), to: sa(40) },
  gdm_impact: { from: sa(39), to: sa(39) },
  diabetes: { from: sa(37), to: sa(38, 6) },
  hypertension: { from: sa(39), to: sa(39) },
  hypertension_chronic: { from: sa(38), to: sa(38) },
  sga: { from: sa(37), to: sa(39) },
  fgr: { from: sa(36), to: sa(38) },
  twins_dc: { from: sa(37), to: sa(38, 6) },
  twins_mc: { from: sa(36), to: sa(37, 6) },
  twins_ma: { from: sa(33), to: sa(34, 6) },
};

export type DeliveryLandmark = { fromDays: number; toDays: number; from: Date; to: Date };

export function deliveryLandmark(lastPeriodStart: string, situation: PregnancySituation): DeliveryLandmark {
  const days = DELIVERY_LANDMARK_DAYS[situation] ?? DELIVERY_LANDMARK_DAYS.standard;
  return {
    fromDays: days.from,
    toDays: days.to,
    from: addDays(lastPeriodStart, days.from),
    to: addDays(lastPeriodStart, days.to),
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
