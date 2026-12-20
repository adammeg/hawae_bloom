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

function isEarlyPostpartum(deliveredAt: string | null | undefined, today: Date): boolean {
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

  if (glucoseMgDl !== undefined) {
    const value = formatGlucose(glucoseMgDl);
    if (glucoseMgDl < 70) {
      alerts.push({
        level: "contact",
        title: t("glucoseLow"),
        message: t("glucoseLowText", { value }),
      });
    } else if (pregnant) {
      const target =
        glucoseTiming === "fasting" ? 95 : glucoseTiming === "1h" ? 140 : glucoseTiming === "2h" ? 120 : 200;
      if (glucoseMgDl >= target) {
        alerts.push({
          level: "contact",
          title: t("glucoseHigh"),
          message: t("glucoseHighText", { value }),
        });
      }
    }
  }

  return alerts;
}
