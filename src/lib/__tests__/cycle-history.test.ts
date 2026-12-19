import {
  addPeriodStart,
  cycleStats,
  MAX_PERIOD_HISTORY,
  predictionCycleLength,
  removePeriodStart,
} from "@/src/lib/cycle-history";
import { addDays, toIsoDate } from "@/src/lib/dates";

describe("period history", () => {
  it("keeps the most recent start first", () => {
    const history = addPeriodStart(addPeriodStart([], "2026-01-01"), "2026-01-29");
    expect(history).toEqual(["2026-01-29", "2026-01-01"]);
    expect(addPeriodStart(history, "2025-12-04")).toEqual(["2026-01-29", "2026-01-01", "2025-12-04"]);
  });

  it("treats a date close to an existing start as a correction", () => {
    expect(addPeriodStart(["2026-01-29", "2026-01-01"], "2026-01-31")).toEqual(["2026-01-31", "2026-01-01"]);
  });

  it("limits the history size", () => {
    let history: string[] = [];
    for (let index = 0; index < 30; index += 1)
      history = addPeriodStart(history, toIsoDate(addDays("2024-01-01", index * 28)));
    expect(history).toHaveLength(MAX_PERIOD_HISTORY);
    expect(history[0]).toBe(toIsoDate(addDays("2024-01-01", 29 * 28)));
  });

  it("removes an entry", () => {
    expect(removePeriodStart(["2026-01-29", "2026-01-01"], "2026-01-29")).toEqual(["2026-01-01"]);
  });
});

describe("cycleStats", () => {
  it("needs at least two cycles", () => {
    expect(cycleStats(["2026-01-29", "2026-01-01"]).averageLength).toBeNull();
  });

  it("averages the recorded cycles", () => {
    const stats = cycleStats(["2026-03-26", "2026-02-26", "2026-01-29", "2026-01-01"]);
    expect(stats.lengths).toEqual([28, 28, 28]);
    expect(stats.averageLength).toBe(28);
    expect(stats.variation).toBe(0);
  });

  it("ignores implausible gaps (a forgotten period)", () => {
    const stats = cycleStats(["2026-04-30", "2026-04-01", "2026-01-30", "2026-01-01"]);
    expect(stats.lengths).toEqual([29, 29]);
    expect(stats.averageLength).toBe(29);
  });

  it("reports the variation between cycles", () => {
    expect(cycleStats(["2026-03-10", "2026-02-05", "2026-01-01"]).variation).toBe(2);
  });
});

describe("predictionCycleLength", () => {
  it("uses the learned average when available", () => {
    expect(predictionCycleLength({ cycleLength: 28, periodHistory: ["2026-03-14", "2026-02-12", "2026-01-12"] })).toBe(
      31,
    );
  });

  it("falls back to the length set by the patient", () => {
    expect(predictionCycleLength({ cycleLength: 30, periodHistory: ["2026-01-12"] })).toBe(30);
  });
});
