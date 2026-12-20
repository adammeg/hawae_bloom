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
      const value = deliveryLandmark("2026-01-01", situation);
      return [value.fromWeeks, value.toWeeks, toIsoDate(value.from), toIsoDate(value.to)];
    };
    expect(landmark("standard")).toEqual([41, 41, "2026-10-15", "2026-10-15"]);
    expect(landmark("gdm_diet")).toEqual([40, 40, "2026-10-08", "2026-10-08"]);
    expect(landmark("gdm_insulin")).toEqual([39, 39, "2026-10-01", "2026-10-01"]);
    expect(landmark("fgr")).toEqual([37, 38, "2026-09-17", "2026-09-24"]);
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
