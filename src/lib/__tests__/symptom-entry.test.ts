import { combinedSymptomAssessment, SYMPTOM_CATALOG, type RatedSymptom } from "@/src/data/symptoms";
import { entrySigns } from "@/src/lib/symptom-entry";

const sign = (id: string, severity?: number): RatedSymptom => ({
  symptom: SYMPTOM_CATALOG.find((item) => item.id === id)!,
  severity,
});
const signs = (rated: RatedSymptom[]) => entrySigns(rated, combinedSymptomAssessment(rated).lead);

describe("entrySigns", () => {
  it("records nothing while no sign is chosen or an intensity is missing", () => {
    expect(signs([])).toBeNull();
    expect(signs([sign("fatigue", 3), sign("fever")])).toBeNull();
  });

  it("puts the sign calling for the most attention first, whatever the order chosen", () => {
    const fatigue = sign("fatigue", 3);
    const chest = sign("chest-pain", 2);
    const expected = {
      symptom: chest.symptom.label,
      severity: 2,
      associatedSymptoms: [fatigue.symptom.label],
      associatedSeverities: [3],
    };
    expect(signs([fatigue, chest])).toEqual(expected);
    expect(signs([chest, fatigue])).toEqual(expected);
  });

  it("keeps the first sign chosen first when none calls for attention", () => {
    expect(signs([sign("fatigue", 2)])).toEqual({
      symptom: sign("fatigue").symptom.label,
      severity: 2,
      associatedSymptoms: [],
      associatedSeverities: [],
    });
  });
});
