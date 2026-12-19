/**
 * Laboratory units for hormone results. Values are stored in the first
 * (reference) unit of each hormone; labs may report either unit.
 *
 * Conversion factors (to validate by the medical team):
 * - Progesterone: 1 ng/mL = 3.18 nmol/L
 * - Estradiol (E2): 1 pg/mL = 3.671 pmol/L
 * - Prolactin: 1 ng/mL = 21.2 mUI/L (WHO 3rd IS 84/500)
 * - LH, FSH: 1 mUI/mL = 1 UI/L
 */
export type HormoneKey = "lhMiUml" | "fshMiUml" | "progesteroneNgMl" | "estradiolPgMl" | "prolactinNgMl";

export type LabUnit = {
  label: string;
  /** Multiply a value in this unit by `toStored` to get the stored unit. */
  toStored: number;
};

export const HORMONE_UNITS: Record<HormoneKey, LabUnit[]> = {
  lhMiUml: [
    { label: "mUI/mL", toStored: 1 },
    { label: "UI/L", toStored: 1 },
  ],
  fshMiUml: [
    { label: "mUI/mL", toStored: 1 },
    { label: "UI/L", toStored: 1 },
  ],
  progesteroneNgMl: [
    { label: "ng/mL", toStored: 1 },
    { label: "nmol/L", toStored: 1 / 3.18 },
  ],
  estradiolPgMl: [
    { label: "pg/mL", toStored: 1 },
    { label: "pmol/L", toStored: 1 / 3.671 },
  ],
  prolactinNgMl: [
    { label: "ng/mL", toStored: 1 },
    { label: "mUI/L", toStored: 1 / 21.2 },
  ],
};

export function storedUnitLabel(key: HormoneKey): string {
  return HORMONE_UNITS[key][0]!.label;
}

/** Converts a value typed in `unitLabel` into the stored unit, rounded to 2 decimals. */
export function toStoredHormoneValue(key: HormoneKey, value: number, unitLabel: string): number {
  const unit = HORMONE_UNITS[key].find((item) => item.label === unitLabel) ?? HORMONE_UNITS[key][0]!;
  return Math.round(value * unit.toStored * 100) / 100;
}
