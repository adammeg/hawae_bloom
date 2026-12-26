import { defaultCycleSettings } from "@/src/lib/persisted-state";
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
const assess = (ids: string[], severity = 3) =>
  combinedSymptomAssessment(ids.map((id) => ({ symptom: byId(id), severity }))).level;

const settings = (patch: Partial<CycleSettings>): CycleSettings => ({
  ...defaultCycleSettings(new Date(2026, 0, 1, 12)),
  onboardingComplete: true,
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

  it("counts every sign with its own intensity, not only the first one", () => {
    const rated = (second?: number) =>
      combinedSymptomAssessment([
        { symptom: byId("fatigue"), severity: 2 },
        { symptom: byId("cycle-pelvic"), severity: second },
      ]);
    expect(rated(10).level).toBe("urgent");
    expect(rated(10).lead?.id).toBe("cycle-pelvic");
    expect(rated(6).level).toBe("contact");
    expect(rated(3).level).toBe("none");
    // Not rated yet: only the sign's own level counts.
    expect(rated(undefined).level).toBe("none");
    expect(combinedSymptomAssessment([{ symptom: byId("chest-pain") }]).level).toBe("urgent");
  });

  it("treats a sudden abdominal pain in the 2nd and 3rd trimesters as an emergency, even when rated low", () => {
    expect(assess(["preg-sudden-pain"], 1)).toBe("urgent");
    expect(assess(["preg-ligament"], 7)).toBe("contact");
    expect(assess(["preg-ligament"], 8)).toBe("urgent");
  });

  it("recognises the emergencies of the weeks after a birth, even when rated low", () => {
    for (const id of [
      "pp-bleeding",
      "pp-fever",
      "pp-headache",
      "pp-vision",
      "pp-rib-pain",
      "pp-edema",
      "pp-breathlessness",
      "pp-retention",
      "pp-self-harm",
      "pp-confusion",
      "chest-pain",
      "calf",
    ])
      expect(assess([id], 1)).toBe("urgent");
    expect(assess(["pp-mood"], 5)).toBe("contact");
    expect(assess(["pp-mood"], 9)).toBe("urgent");
    expect(assess(["pp-lochia", "dizziness"], 1)).toBe("urgent");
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

  it("offers the sudden abdominal pain in the 2nd and 3rd trimesters", () => {
    for (const pregnancyTrimester of [2, 3] as const)
      expect(ids({ careMode: "pregnancy", pregnancyLastPeriodStart: "2026-01-01", pregnancyTrimester })).toContain(
        "preg-sudden-pain",
      );
  });

  it("replaces the cycle list by the postpartum list for 6 weeks after a birth", () => {
    const today = new Date(2026, 11, 22, 9);
    const at = (patch: Partial<CycleSettings>) => symptomsForSettings(settings(patch), today).map((item) => item.id);
    const recent = at({ careMode: "cycle", deliveredAt: "2026-11-10" });
    expect(recent).toEqual(
      expect.arrayContaining(["pp-headache", "pp-bleeding", "pp-self-harm", "chest-pain", "calf"]),
    );
    expect(recent.filter((id) => id.startsWith("cycle-") || ["headache", "fever"].includes(id))).toEqual([]);
    expect(at({ careMode: "cycle", deliveredAt: "2026-11-09" })).toContain("cycle-pelvic");
    expect(at({ careMode: "cycle", deliveredAt: null }).some((id) => id.startsWith("pp-"))).toBe(false);
    // A new pregnancy takes precedence.
    expect(at({ careMode: "pregnancy", deliveredAt: "2026-11-10" })).toContain("preg-movements");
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
