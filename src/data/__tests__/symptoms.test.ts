import {
  combinedSymptomAssessment,
  SYMPTOM_CATALOG,
  symptomAlertLevel,
  symptomsForSettings,
  type SymptomDefinition,
} from "@/src/data/symptoms";
import type { CycleSettings } from "@/src/state/cycle-context";

const byId = (id: string): SymptomDefinition => {
  const symptom = SYMPTOM_CATALOG.find((item) => item.id === id);
  if (!symptom) throw new Error(`Unknown symptom ${id}`);
  return symptom;
};
const assess = (ids: string[], severity = 3) => combinedSymptomAssessment(ids.map(byId), severity).level;

const settings = (patch: Partial<CycleSettings>): CycleSettings => ({
  firstName: "",
  onboardingComplete: true,
  careMode: "cycle",
  lastPeriodStart: "2026-01-01",
  periodHistory: [],
  pregnancyDatingSource: "lmp",
  deliveredAt: null,
  cycleLength: 28,
  periodLength: 5,
  pregnancyTrimester: 1,
  pregnancyLastPeriodStart: null,
  pmaStage: 1,
  pmaTimelineEnabled: false,
  pmaProtocolType: "fiv",
  pmaTreatmentStart: "2026-01-01",
  pmaProcedureDate: "2026-01-01",
  pmaResultDate: "2026-01-01",
  ...patch,
});

describe("catalog integrity", () => {
  it("has unique ids", () => {
    const ids = SYMPTOM_CATALOG.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("symptomAlertLevel", () => {
  it("respects base levels and severity thresholds", () => {
    expect(symptomAlertLevel(byId("chest-pain"), 1)).toBe("urgent");
    expect(symptomAlertLevel(byId("fatigue"), 7)).toBe("none");
    expect(symptomAlertLevel(byId("fatigue"), 8)).toBe("contact");
    expect(symptomAlertLevel(byId("cycle-pelvic"), 9)).toBe("urgent");
  });

  it("asks for contact for any symptom rated 9 or 10", () => {
    expect(symptomAlertLevel(byId("preg-constipation"), 9)).toBe("contact");
  });
});

describe("combined triage", () => {
  it("escalates dangerous associations", () => {
    expect(assess(["chest-pain", "breathlessness"])).toBe("urgent");
    expect(assess(["calf", "breathlessness"])).toBe("urgent");
    expect(assess(["preg-t1-bleeding", "fever"])).toBe("urgent");
    expect(assess(["dizziness", "cycle-heavy-bleeding"])).toBe("urgent");
    expect(assess(["cycle-urinary", "fever"])).toBe("urgent");
    expect(assess(["preg-urinary", "fever"])).toBe("urgent");
    expect(assess(["preg-urinary", "preg-back"])).toBe("urgent");
  });

  it("detects pre-eclampsia warning signs together", () => {
    expect(assess(["preg-headache", "preg-vision"])).toBe("urgent");
  });

  it("detects ovarian hyperstimulation warning signs together", () => {
    expect(assess(["pma-bloating", "pma-weight"], 3)).toBe("contact");
    expect(assess(["pma-swelling", "pma-vomiting"], 3)).toBe("urgent");
  });

  it("stays quiet for a mild isolated symptom", () => {
    expect(assess(["fatigue"], 3)).toBe("none");
  });
});

describe("symptomsForSettings", () => {
  const ids = (patch: Partial<CycleSettings>) => symptomsForSettings(settings(patch)).map((item) => item.id);

  it("filters pregnancy symptoms by trimester once the pregnancy is dated", () => {
    const t1 = ids({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyTrimester: 1 });
    expect(t1).toContain("preg-t1-bleeding");
    expect(t1).not.toContain("preg-movements");
    const t3 = ids({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyTrimester: 3 });
    expect(t3).toContain("preg-movements");
    expect(t3).not.toContain("preg-t1-bleeding");
  });

  it("offers every pregnancy warning sign while the pregnancy is not dated", () => {
    const undated = ids({ careMode: "pregnancy", pregnancyLastPeriodStart: null });
    expect(undated).toContain("preg-t1-bleeding");
    expect(undated).toContain("preg-movements");
  });

  it("offers urinary symptoms during pregnancy", () => {
    expect(ids({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyTrimester: 2 })).toContain(
      "preg-urinary",
    );
  });

  it("filters PMA symptoms by protocol stage", () => {
    expect(ids({ careMode: "pma", pmaStage: 2 })).not.toContain("pma-swelling");
    expect(ids({ careMode: "pma", pmaStage: 5 })).toContain("pma-swelling");
  });
});
