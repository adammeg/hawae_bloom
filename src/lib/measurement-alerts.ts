import type { CareMode } from "@/src/types/content";
import type { Measurement } from "@/src/types/patient";
import { DATE_LOCALE } from "@/src/i18n/core";
import { tMeasurements as t } from "@/src/i18n/texts/measurements";

/**
 * Alert thresholds for self-measurements.
 *
 * ⚠️ Thresholds must be validated by the HawaeMD medical team before release.
 * Sources used for this first version:
 * - Hypertension in pregnancy: ≥ 140/90 mmHg is abnormal, ≥ 160/110 mmHg is
 *   severe and needs immediate assessment (ACOG / NICE NG133 / CNGOF).
 * - After a birth: the pregnancy thresholds apply for 6 weeks, since
 *   pre-eclampsia can occur in the postpartum period (ACOG / NICE NG133).
 * - Outside pregnancy: ≥ 180/120 mmHg needs urgent assessment (ESC/ESH).
 * - Gestational diabetes self-monitoring targets: fasting < 0.95 g/L,
 *   1 h post-meal < 1.40 g/L, 2 h post-meal < 1.20 g/L (CNGOF/SFD, ADA).
 * - Glucose thresholds added on 22/12/2026 at the request of the medical lead,
 *   to be confirmed by them:
 *   · < 0.70 g/L low, < 0.54 g/L clinically significant hypoglycaemia (ADA level 2);
 *   · pregnancy, fasting ≥ 1.26 g/L: range of diabetes that existed before (IADPSG/WHO);
 *   · pregnancy, ≥ 2.00 g/L: same-day assessment, because ketoacidosis occurs at
 *     lower values in pregnancy (case series: PMC9681617, PMC6721267);
 *   · otherwise, fasting ≥ 1.10 g/L: above normal, ≥ 1.26 g/L: diabetes range (HAS),
 *     both to be confirmed by a laboratory test;
 *   · otherwise, ≥ 2.00 g/L at any time: diabetes criterion with symptoms (HAS/WHO);
 *   · otherwise, ≥ 3.00 g/L: urgent (CDC patient advice on ketoacidosis).
 */
export type MeasurementAlertLevel = "contact" | "urgent";

export type MeasurementAlert = {
  level: MeasurementAlertLevel;
  title: string;
  message: string;
};

export type GlucoseUnit = "g/L" | "mg/dL" | "mmol/L";

export const GLUCOSE_UNITS: GlucoseUnit[] = ["g/L", "mg/dL", "mmol/L"];

const MG_DL_PER_MMOL_L = 18.016;

/** Converts a glucose value typed in `unit` to mg/dL (the stored unit). */
export function glucoseToMgDl(value: number, unit: GlucoseUnit): number {
  if (unit === "g/L") return value * 100;
  if (unit === "mmol/L") return value * MG_DL_PER_MMOL_L;
  return value;
}

export function formatGlucose(mgDl: number): string {
  const gL = (mgDl / 100).toLocaleString(DATE_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${gL} g/L (${Math.round(mgDl)} mg/dL)`;
}

type Context = { careMode: CareMode; deliveredAt?: string | null; today?: Date };

/** Days after a birth during which the pregnancy blood-pressure thresholds still apply. */
export const POSTPARTUM_BP_DAYS = 42;

export function isEarlyPostpartum(deliveredAt: string | null | undefined, today: Date): boolean {
  if (!deliveredAt) return false;
  const [year, month, day] = deliveredAt.split("-").map(Number);
  const birth = new Date(year!, month! - 1, day!, 12);
  const noon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const days = Math.round((noon.getTime() - birth.getTime()) / 86_400_000);
  return days >= 0 && days <= POSTPARTUM_BP_DAYS;
}

export function assessMeasurement(
  measurement: Omit<Measurement, "id" | "measuredAt">,
  { careMode, deliveredAt, today = new Date() }: Context,
): MeasurementAlert[] {
  const alerts: MeasurementAlert[] = [];
  const pregnant = careMode === "pregnancy";
  const postpartum = !pregnant && isEarlyPostpartum(deliveredAt, today);
  const obstetric = pregnant || postpartum;
  const { systolic, diastolic, glucoseMgDl, glucoseTiming } = measurement;

  if (systolic !== undefined && diastolic !== undefined) {
    const value = `${systolic}/${diastolic} mmHg`;
    if (obstetric && (systolic >= 160 || diastolic >= 110)) {
      alerts.push({
        level: "urgent",
        title: t("bpVeryHigh"),
        message: postpartum ? t("bpVeryHighPostpartum", { value }) : t("bpVeryHighPregnant", { value }),
      });
    } else if (!obstetric && (systolic >= 180 || diastolic >= 120)) {
      alerts.push({
        level: "urgent",
        title: t("bpVeryHigh"),
        message: t("bpVeryHighOther", { value }),
      });
    } else if (systolic >= 140 || diastolic >= 90) {
      alerts.push({
        level: "contact",
        title: t("bpHigh"),
        message: pregnant
          ? t("bpHighPregnant", { value })
          : postpartum
            ? t("bpHighPostpartum", { value })
            : t("bpHighOther", { value }),
      });
    }
  }

  const glucose = glucoseMgDl === undefined ? null : assessGlucose(glucoseMgDl, glucoseTiming ?? "other", pregnant);
  if (glucose) alerts.push(glucose);

  return alerts;
}

type GlucoseTiming = NonNullable<Measurement["glucoseTiming"]>;

/** Self-monitoring targets in pregnancy; at another moment, no value should exceed the 1 h target. */
const PREGNANCY_TARGETS: Record<GlucoseTiming, number> = { fasting: 95, "1h": 140, "2h": 120, other: 140 };

function assessGlucose(mgDl: number, timing: GlucoseTiming, pregnant: boolean): MeasurementAlert | null {
  const value = formatGlucose(mgDl);
  // Whole mg/dL, so that the same threshold applies whatever the unit typed (11.1 mmol/L = 2.00 g/L).
  const level = Math.round(mgDl);
  if (level < 54) return { level: "urgent", title: t("glucoseVeryLow"), message: t("glucoseVeryLowText", { value }) };
  if (level < 70) return { level: "contact", title: t("glucoseLow"), message: t("glucoseLowText", { value }) };

  if (pregnant) {
    if (level >= 200)
      return { level: "urgent", title: t("glucoseVeryHigh"), message: t("glucoseVeryHighPregnant", { value }) };
    if (timing === "fasting" && level >= 126)
      return { level: "contact", title: t("glucoseHigh"), message: t("glucoseFastingPregnant", { value }) };
    if (level >= PREGNANCY_TARGETS[timing])
      return { level: "contact", title: t("glucoseHigh"), message: t("glucoseHighText", { value }) };
    return null;
  }

  if (level >= 300)
    return { level: "urgent", title: t("glucoseVeryHigh"), message: t("glucoseVeryHighOther", { value }) };
  if (level >= 200)
    return { level: "contact", title: t("glucoseAbnormal"), message: t("glucoseAbnormalText", { value }) };
  if (timing === "fasting" && level >= 110)
    return { level: "contact", title: t("glucoseFastingHigh"), message: t("glucoseFastingHighText", { value }) };
  return null;
}
