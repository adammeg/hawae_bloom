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
    countryLabel: "Tunisie",
    medical: "190",
    medicalLabel: "SAMU 190",
    police: "197",
    policeLabel: "Police 197",
    violenceHelpline: "1899",
    violenceHelplineLabel: "Ligne verte violences faites aux femmes 1899",
  },
  FR: {
    countryLabel: "France",
    medical: "15",
    medicalLabel: "SAMU 15",
    police: "17",
    policeLabel: "Police 17",
    violenceHelpline: "3919",
    violenceHelplineLabel: "Violences Femmes Info 3919",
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
