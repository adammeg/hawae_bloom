import type { PatientRecord } from "@/src/types/patient";

/** "None known": says more to a clinician than an empty list. Stored, never shown as such. */
export const NONE_KNOWN = "none-known";
export const BLOOD_TYPES = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"] as const;

export type RecordList = "allergies" | "history" | "currentTreatments";
export type RecordState = { kind: "empty" } | { kind: "none" } | { kind: "items"; items: string[] };

/** Earlier versions stored the words "Non renseigné(e)s" as if they were an answer. */
const isPlaceholder = (value: string) => !value.trim() || value.startsWith("Non renseign");

export function recordState(values: readonly string[]): RecordState {
  if (values.includes(NONE_KNOWN)) return { kind: "none" };
  const items = values.filter((value) => !isPlaceholder(value));
  return items.length ? { kind: "items", items } : { kind: "empty" };
}

/**
 * A blood group reads "O−" in every language: without these marks, a
 * right-to-left screen shows the sign first ("−O").
 */
export const bloodLabel = (type: string) => `\u2066${type}\u2069`;

export const bloodType = (record: Pick<PatientRecord, "bloodType">) =>
  isPlaceholder(record.bloodType) ? null : record.bloodType;

/** Adds an item; writing one takes back "none known". Same words twice are kept once. */
export function addItem(values: readonly string[], text: string): string[] {
  const item = text.trim().replace(/\s+/g, " ").slice(0, 200);
  const state = recordState(values);
  const items = state.kind === "items" ? state.items : [];
  if (!item || items.some((known) => known.toLocaleLowerCase() === item.toLocaleLowerCase())) return [...values];
  return [...items, item];
}

export function removeItem(values: readonly string[], item: string): string[] {
  return values.filter((value) => value !== item && !isPlaceholder(value));
}
