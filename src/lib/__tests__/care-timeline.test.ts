import { deliveryLandmarkText } from "@/src/lib/delivery-landmark-text";
import { addDays, toIsoDate } from "@/src/lib/dates";
import {
  deliveryLandmark,
  derivePmaStage,
  isChronologicalProtocol,
  pregnancyLmpError,
  pregnancyProgress,
} from "@/src/lib/care-timeline";

const today = new Date(2026, 5, 15, 10);
const lmp = (daysAgo: number) => toIsoDate(addDays(today, -daysAgo));

describe("pregnancyProgress", () => {
  it("computes weeks of amenorrhoea and extra days", () => {
    const progress = pregnancyProgress(lmp(12 * 7 + 3), today);
    expect([progress.weeks, progress.extraDays]).toEqual([12, 3]);
  });

  it("uses 14 and 28 weeks as trimester boundaries", () => {
    expect(pregnancyProgress(lmp(13 * 7 + 6), today).trimester).toBe(1);
    expect(pregnancyProgress(lmp(14 * 7), today).trimester).toBe(2);
    expect(pregnancyProgress(lmp(27 * 7 + 6), today).trimester).toBe(2);
    expect(pregnancyProgress(lmp(28 * 7), today).trimester).toBe(3);
  });

  it("sets the term at 41 weeks (287 days)", () => {
    expect(toIsoDate(pregnancyProgress("2026-01-01", today).estimatedDueDate)).toBe("2026-10-15");
  });

  it("gives the delivery landmark for each situation reported by the team", () => {
    const landmark = (situation: Parameters<typeof deliveryLandmark>[1]) => {
      const { fromDays, toDays, from, to } = deliveryLandmark("2026-01-01", situation);
      const age = (days: number) => `${Math.floor(days / 7)}+${days % 7}`;
      return [age(fromDays), age(toDays), toIsoDate(from), toIsoDate(to)];
    };
    // Decided by the medical lead.
    expect(landmark("standard")).toEqual(["41+0", "41+0", "2026-10-15", "2026-10-15"]);
    expect(landmark("gdm")).toEqual(["40+0", "40+0", "2026-10-08", "2026-10-08"]);
    expect(landmark("gdm_impact")).toEqual(["39+0", "39+0", "2026-10-01", "2026-10-01"]);
    // CNGOF and FIGO.
    expect(landmark("diabetes").slice(0, 2)).toEqual(["37+0", "38+6"]);
    expect(landmark("hypertension").slice(0, 2)).toEqual(["39+0", "39+0"]);
    expect(landmark("hypertension_chronic").slice(0, 2)).toEqual(["38+0", "38+0"]);
    expect(landmark("sga").slice(0, 2)).toEqual(["37+0", "39+0"]);
    expect(landmark("fgr").slice(0, 2)).toEqual(["36+0", "38+0"]);
    expect(landmark("twins_dc")).toEqual(["37+0", "38+6", "2026-09-17", "2026-09-30"]);
    expect(landmark("twins_mc").slice(0, 2)).toEqual(["36+0", "37+6"]);
    expect(landmark("twins_ma").slice(0, 2)).toEqual(["33+0", "34+6"]);
  });

  it("writes the landmark in words, with days when needed", () => {
    const text = (situation: Parameters<typeof deliveryLandmark>[1]) =>
      deliveryLandmarkText("2026-01-01", situation, toIsoDate);
    expect(text("standard")).toBe("Terme (41 SA) : 2026-10-15.");
    expect(text("gdm")).toContain("vers 40 SA, le 2026-10-08");
    expect(text("twins_dc")).toContain("entre 37 SA et 38 SA + 6 j, du 2026-09-17 au 2026-09-30");
  });

  it("flags a dating beyond 42 weeks + 6 days", () => {
    expect(pregnancyProgress(lmp(42 * 7 + 6), today).beyondTerm).toBe(false);
    expect(pregnancyProgress(lmp(42 * 7 + 7), today).beyondTerm).toBe(true);
  });
});

describe("pregnancyLmpError", () => {
  const date = (daysAgo: number) => addDays(today, -daysAgo);

  it("accepts a plausible date", () => {
    expect(pregnancyLmpError(date(0), today)).toBeNull();
    expect(pregnancyLmpError(date(42 * 7 + 6), today)).toBeNull();
  });

  it("rejects a missing, future or too old date", () => {
    expect(pregnancyLmpError(null, today)).not.toBeNull();
    expect(pregnancyLmpError(date(-1), today)).not.toBeNull();
    expect(pregnancyLmpError(date(42 * 7 + 7), today)).not.toBeNull();
  });
});

describe("derivePmaStage", () => {
  const protocol = {
    pmaTimelineEnabled: true,
    pmaTreatmentStart: "2026-06-10",
    pmaProcedureDate: "2026-06-20",
    pmaResultDate: "2026-07-02",
  };
  const at = (iso: string) => derivePmaStage(protocol, new Date(`${iso}T10:00:00`));

  it("stays at stage 1 until the protocol is configured", () => {
    expect(derivePmaStage({ ...protocol, pmaTimelineEnabled: false }, today)).toBe(1);
  });

  it("follows the protocol dates", () => {
    expect(at("2026-06-05")).toBe(2);
    expect(at("2026-06-10")).toBe(3);
    expect(at("2026-06-20")).toBe(4);
    expect(at("2026-06-25")).toBe(5);
    expect(at("2026-07-02")).toBe(6);
  });

  it("checks protocol chronology", () => {
    expect(isChronologicalProtocol("2026-06-10", "2026-06-20", "2026-07-02")).toBe(true);
    expect(isChronologicalProtocol("2026-06-21", "2026-06-20", "2026-07-02")).toBe(false);
  });
});
