import type { CareMode } from "@/src/types/content";
import type { Measurement } from "@/src/types/patient";
import { DATE_LOCALE } from "@/src/i18n/core";

/**
 * Alert thresholds for self-measurements.
 *
 * ⚠️ Thresholds must be validated by the HawaeMD medical team before release.
 * Sources used for this first version:
 * - Hypertension in pregnancy: ≥ 140/90 mmHg is abnormal, ≥ 160/110 mmHg is
 *   severe and needs immediate assessment (ACOG / NICE NG133 / CNGOF).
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

type Context = { careMode: CareMode };

export function assessMeasurement(
  measurement: Omit<Measurement, "id" | "measuredAt">,
  { careMode }: Context,
): MeasurementAlert[] {
  const alerts: MeasurementAlert[] = [];
  const pregnant = careMode === "pregnancy";
  const { systolic, diastolic, glucoseMgDl, glucoseTiming } = measurement;

  if (systolic !== undefined && diastolic !== undefined) {
    const value = `${systolic}/${diastolic} mmHg`;
    if (pregnant && (systolic >= 160 || diastolic >= 110)) {
      alerts.push({
        level: "urgent",
        title: "Tension très élevée",
        message: `${value} pendant la grossesse nécessite une évaluation immédiate. Contactez votre maternité ou les urgences sans attendre, même si vous vous sentez bien.`,
      });
    } else if (!pregnant && (systolic >= 180 || diastolic >= 120)) {
      alerts.push({
        level: "urgent",
        title: "Tension très élevée",
        message: `${value} nécessite un avis médical immédiat, surtout en cas de maux de tête, douleur thoracique, essoufflement ou trouble de la vue.`,
      });
    } else if (systolic >= 140 || diastolic >= 90) {
      alerts.push({
        level: "contact",
        title: "Tension élevée",
        message: pregnant
          ? `${value} est au-dessus de la normale pendant la grossesse. Contactez votre sage-femme, votre médecin ou la maternité aujourd’hui. Maux de tête, troubles visuels, douleur sous les côtes ou gonflement soudain : appelez les urgences.`
          : `${value} est au-dessus de la normale. Reprenez la mesure au calme après 5 minutes de repos et parlez-en à votre médecin.`,
      });
    }
  }

  if (glucoseMgDl !== undefined) {
    const value = formatGlucose(glucoseMgDl);
    if (glucoseMgDl < 70) {
      alerts.push({
        level: "contact",
        title: "Glycémie basse",
        message: `${value} est une valeur basse. Suivez les consignes reçues de votre équipe et contactez-la si cela se répète ou si vous vous sentez mal.`,
      });
    } else if (pregnant) {
      const target =
        glucoseTiming === "fasting" ? 95 : glucoseTiming === "1h" ? 140 : glucoseTiming === "2h" ? 120 : 200;
      if (glucoseMgDl >= target) {
        alerts.push({
          level: "contact",
          title: "Glycémie au-dessus des objectifs",
          message: `${value} dépasse l’objectif habituel de la grossesse pour ce moment de mesure. Signalez-le à votre équipe de suivi (diabète gestationnel).`,
        });
      }
    }
  }

  return alerts;
}
