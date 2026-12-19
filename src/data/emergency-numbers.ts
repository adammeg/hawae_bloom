import { tEmergency as t } from "@/src/i18n/texts/emergency";

/**
 * Emergency numbers by country. Every number shown or dialled by the app must
 * come from here, never be hard-coded in a screen.
 *
 * ⚠️ To be validated by a clinician practising in each country before release.
 */
export type EmergencyCountry = "TN" | "FR";

export type EmergencyNumbers = {
  countryLabel: string;
  /** Medical emergency (SAMU). */
  medical: string;
  medicalLabel: string;
  police: string;
  policeLabel: string;
  /** Listening / orientation line for violence against women (not an emergency line). */
  violenceHelpline: string;
  violenceHelplineLabel: string;
};

export const EMERGENCY_NUMBERS: Record<EmergencyCountry, EmergencyNumbers> = {
  TN: {
    countryLabel: t("tunisia"),
    medical: "190",
    medicalLabel: t("samu", { number: "190" }),
    police: "197",
    policeLabel: t("police", { number: "197" }),
    violenceHelpline: "1899",
    violenceHelplineLabel: t("helplineTN", { number: "1899" }),
  },
  FR: {
    countryLabel: t("france"),
    medical: "15",
    medicalLabel: t("samu", { number: "15" }),
    police: "17",
    policeLabel: t("police", { number: "17" }),
    violenceHelpline: "3919",
    violenceHelplineLabel: t("helplineFR", { number: "3919" }),
  },
};

export const EMERGENCY_COUNTRIES: EmergencyCountry[] = ["TN", "FR"];

/**
 * The app targets Tunisia: Tunisia is the default. France is only picked when
 * the phone region is explicitly France; the patient can change it in Settings.
 */
export function defaultEmergencyCountry(regionCode: string | null | undefined): EmergencyCountry {
  return regionCode === "FR" ? "FR" : "TN";
}

export function isEmergencyCountry(value: unknown): value is EmergencyCountry {
  return value === "TN" || value === "FR";
}
