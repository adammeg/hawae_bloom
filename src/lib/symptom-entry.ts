import type { SymptomEntry } from "@/src/types/patient";

/** Associated symptoms with their intensity when it was recorded: "Douleur pelvienne (9/10)". */
export function associatedSymptomLabels(
  entry: Pick<SymptomEntry, "associatedSymptoms" | "associatedSeverities">,
): string[] {
  return (entry.associatedSymptoms ?? []).map((label, index) => {
    const severity = entry.associatedSeverities?.[index];
    return severity === undefined ? label : `${label} (${severity}/10)`;
  });
}
