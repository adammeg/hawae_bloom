import { addDays, daysBetween, fromIsoDate, toIsoDate } from "@/src/lib/dates";
import type { CycleSettings } from "@/src/state/cycle-context";

export type PregnancyProgress = {
  gestationalDays: number;
  weeks: number;
  extraDays: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate: Date;
  /** Beyond 42 weeks of amenorrhoea: the dating is most likely out of date (birth, loss…). */
  beyondTerm: boolean;
};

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
    estimatedDueDate: addDays(lastPeriodStart, 280),
    beyondTerm: gestationalDays > MAX_GESTATIONAL_DAYS,
  };
}

/**
 * Validates the first day of the last menstrual period used to date a
 * pregnancy. Returns an error message, or null when the date is plausible.
 * Shared by onboarding and the follow-up screen so both apply the same rule.
 */
export function pregnancyLmpError(lastPeriodStart: Date | null, today = new Date()): string | null {
  if (!lastPeriodStart) return "Indiquez la date du premier jour des dernières règles au format JJ/MM/AAAA.";
  const days = daysBetween(lastPeriodStart, today);
  if (days < 0) return "Cette date est dans le futur.";
  if (days > MAX_GESTATIONAL_DAYS)
    return "Cette date correspond à plus de 42 semaines d’aménorrhée. Vérifiez-la avec votre sage-femme ou votre médecin.";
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
