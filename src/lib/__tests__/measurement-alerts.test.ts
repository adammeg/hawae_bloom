import { assessMeasurement, formatGlucose, glucoseToMgDl } from "@/src/lib/measurement-alerts";

const levels = (...args: Parameters<typeof assessMeasurement>) =>
  assessMeasurement(...args).map((alert) => alert.level);
const pregnancy = { careMode: "pregnancy" as const };
const cycle = { careMode: "cycle" as const };

describe("glucose units", () => {
  it("converts to mg/dL", () => {
    expect(glucoseToMgDl(0.92, "g/L")).toBeCloseTo(92);
    expect(glucoseToMgDl(5.1, "mmol/L")).toBeCloseTo(91.9, 1);
    expect(glucoseToMgDl(110, "mg/dL")).toBe(110);
  });

  it("formats in g/L and mg/dL", () => {
    expect(formatGlucose(95)).toBe("0,95 g/L (95 mg/dL)");
  });
});

describe("blood pressure alerts", () => {
  it("is silent for a normal pressure", () => {
    expect(levels({ systolic: 120, diastolic: 78 }, pregnancy)).toEqual([]);
  });

  it("asks to contact the team from 140/90 in pregnancy", () => {
    expect(levels({ systolic: 140, diastolic: 80 }, pregnancy)).toEqual(["contact"]);
    expect(levels({ systolic: 130, diastolic: 90 }, pregnancy)).toEqual(["contact"]);
  });

  it("is urgent from 160/110 in pregnancy", () => {
    expect(levels({ systolic: 160, diastolic: 95 }, pregnancy)).toEqual(["urgent"]);
    expect(levels({ systolic: 150, diastolic: 110 }, pregnancy)).toEqual(["urgent"]);
  });

  it("uses the general 180/120 urgent threshold outside pregnancy", () => {
    expect(levels({ systolic: 165, diastolic: 100 }, cycle)).toEqual(["contact"]);
    expect(levels({ systolic: 180, diastolic: 100 }, cycle)).toEqual(["urgent"]);
  });

  it("keeps the pregnancy thresholds for 6 weeks after a birth", () => {
    const today = new Date(2026, 11, 20, 9);
    const recent = { careMode: "cycle" as const, deliveredAt: "2026-11-15", today };
    expect(levels({ systolic: 162, diastolic: 95 }, recent)).toEqual(["urgent"]);
    expect(levels({ systolic: 142, diastolic: 85 }, recent)).toEqual(["contact"]);
    const sixWeeks = { careMode: "cycle" as const, deliveredAt: "2026-11-08", today };
    expect(levels({ systolic: 162, diastolic: 95 }, sixWeeks)).toEqual(["urgent"]);
    const later = { careMode: "cycle" as const, deliveredAt: "2026-11-07", today };
    expect(levels({ systolic: 162, diastolic: 95 }, later)).toEqual(["contact"]);
    expect(assessMeasurement({ systolic: 162, diastolic: 95 }, recent)[0]!.message).toContain("accouchement");
  });

  it("ignores an incomplete pressure", () => {
    expect(levels({ systolic: 170 }, pregnancy)).toEqual([]);
  });
});

describe("glucose alerts", () => {
  it("applies pregnancy self-monitoring targets per timing", () => {
    expect(levels({ glucoseMgDl: 92, glucoseTiming: "fasting" }, pregnancy)).toEqual([]);
    expect(levels({ glucoseMgDl: 95, glucoseTiming: "fasting" }, pregnancy)).toEqual(["contact"]);
    expect(levels({ glucoseMgDl: 139, glucoseTiming: "1h" }, pregnancy)).toEqual([]);
    expect(levels({ glucoseMgDl: 140, glucoseTiming: "1h" }, pregnancy)).toEqual(["contact"]);
    expect(levels({ glucoseMgDl: 120, glucoseTiming: "2h" }, pregnancy)).toEqual(["contact"]);
  });

  it("flags a low value in any mode", () => {
    expect(levels({ glucoseMgDl: 62 }, pregnancy)).toEqual(["contact"]);
    expect(levels({ glucoseMgDl: 62 }, cycle)).toEqual(["contact"]);
  });

  it("is urgent below 0.54 g/L in any mode", () => {
    expect(levels({ glucoseMgDl: 53 }, pregnancy)).toEqual(["urgent"]);
    expect(levels({ glucoseMgDl: 53 }, cycle)).toEqual(["urgent"]);
    expect(levels({ glucoseMgDl: 54 }, cycle)).toEqual(["contact"]);
    expect(levels({ glucoseMgDl: 70, glucoseTiming: "fasting" }, cycle)).toEqual([]);
  });

  it("is urgent from 2.00 g/L in pregnancy, whatever the moment and the unit", () => {
    for (const glucoseTiming of ["fasting", "1h", "2h", "other"] as const) {
      expect(levels({ glucoseMgDl: 199, glucoseTiming }, pregnancy)).toEqual(["contact"]);
      expect(levels({ glucoseMgDl: 200, glucoseTiming }, pregnancy)).toEqual(["urgent"]);
    }
    expect(levels({ glucoseMgDl: glucoseToMgDl(11.1, "mmol/L") }, pregnancy)).toEqual(["urgent"]);
  });

  it("asks for a quick check for a fasting value from 1.26 g/L in pregnancy", () => {
    const message = (glucoseMgDl: number) =>
      assessMeasurement({ glucoseMgDl, glucoseTiming: "fasting" }, pregnancy)[0]!.message;
    expect(message(126)).toContain("aujourd’hui ou demain");
    expect(message(125)).not.toContain("aujourd’hui ou demain");
  });

  it("flags high values outside pregnancy: fasting from 1.10, any time from 2.00, urgent from 3.00 g/L", () => {
    for (const careMode of ["cycle", "pma"] as const) {
      expect(levels({ glucoseMgDl: 109, glucoseTiming: "fasting" }, { careMode })).toEqual([]);
      expect(levels({ glucoseMgDl: 110, glucoseTiming: "fasting" }, { careMode })).toEqual(["contact"]);
      expect(levels({ glucoseMgDl: 199, glucoseTiming: "1h" }, { careMode })).toEqual([]);
      expect(levels({ glucoseMgDl: 200, glucoseTiming: "2h" }, { careMode })).toEqual(["contact"]);
      expect(levels({ glucoseMgDl: 299 }, { careMode })).toEqual(["contact"]);
      expect(levels({ glucoseMgDl: 300, glucoseTiming: "fasting" }, { careMode })).toEqual(["urgent"]);
    }
  });

  it("can raise both a pressure and a glucose alert", () => {
    expect(levels({ systolic: 162, diastolic: 105, glucoseMgDl: 98, glucoseTiming: "fasting" }, pregnancy)).toEqual([
      "urgent",
      "contact",
    ]);
  });
});
