import type { RatedSymptom, SymptomDefinition } from "@/src/data/symptoms";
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

/**
 * The signs of one entry: the one calling for the most attention first (it gives
 * the entry its title), then the others in the order she chose them.
 * Null until every sign has an intensity: nothing is assumed for her.
 */
export function entrySigns(
  rated: RatedSymptom[],
  lead: SymptomDefinition | undefined,
): Pick<SymptomEntry, "symptom" | "severity" | "associatedSymptoms" | "associatedSeverities"> | null {
  const main = rated.find((item) => item.symptom.id === lead?.id) ?? rated[0];
  if (!main || rated.some((item) => item.severity === undefined)) return null;
  const others = rated.filter((item) => item !== main);
  return {
    symptom: main.symptom.label,
    severity: main.severity!,
    associatedSymptoms: others.map((item) => item.symptom.label),
    associatedSeverities: others.map((item) => item.severity!),
  };
}
