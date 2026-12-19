import { SYMPTOM_CATALOG } from "@/src/data/symptoms";
import { SYMPTOM_TEXTS } from "../texts/symptoms-data";

describe("symptom translations", () => {
  it.each(["ar", "en", "aeb"] as const)("covers every symptom label and guidance in %s", (language) => {
    for (const symptom of SYMPTOM_CATALOG) {
      const entry = SYMPTOM_TEXTS[language][symptom.id];
      expect(entry?.[0]).toBeTruthy();
      expect(entry?.[1]).toBeTruthy();
    }
    expect(Object.keys(SYMPTOM_TEXTS[language]).sort()).toEqual(SYMPTOM_CATALOG.map((item) => item.id).sort());
  });
});
