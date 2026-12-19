import {
  addDays,
  buildMonthGrid,
  daysBetween,
  fromIsoDate,
  getCyclePhase,
  getNextPeriodStart,
  toIsoDate,
} from "@/src/lib/dates";

describe("ISO date helpers", () => {
  it("round-trips local dates without timezone drift", () => {
    expect(toIsoDate(fromIsoDate("2026-03-29"))).toBe("2026-03-29");
    expect(toIsoDate(addDays("2026-02-27", 2))).toBe("2026-03-01");
  });

  it("counts calendar days across a DST change", () => {
    expect(daysBetween(fromIsoDate("2026-03-28"), fromIsoDate("2026-03-30"))).toBe(2);
    expect(daysBetween(fromIsoDate("2026-10-24"), fromIsoDate("2026-10-26"))).toBe(2);
  });
});

describe("getCyclePhase (28-day cycle, 5-day period)", () => {
  const start = "2026-01-01";
  const phase = (offset: number) => getCyclePhase(addDays(start, offset), start, 28, 5);

  it("marks the recorded period", () => {
    expect(phase(0)).toBe("period");
    expect(phase(4)).toBe("period");
    expect(phase(5)).toBeNull();
  });

  it("estimates ovulation 14 days before the next period", () => {
    expect(phase(14)).toBe("ovulation");
  });

  it("estimates a fertile window from 5 days before to 1 day after ovulation", () => {
    expect(phase(8)).toBeNull();
    expect(phase(9)).toBe("fertile");
    expect(phase(15)).toBe("fertile");
    expect(phase(16)).toBeNull();
  });

  it("predicts the following periods", () => {
    expect(phase(28)).toBe("predicted");
    expect(phase(32)).toBe("predicted");
    expect(phase(56)).toBe("predicted");
  });

  it("returns nothing before the recorded period", () => {
    expect(phase(-1)).toBeNull();
  });
});

describe("getNextPeriodStart", () => {
  afterEach(() => jest.useRealTimers());

  it("returns the first predicted period that is today or later", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 1, 10, 9));
    expect(toIsoDate(getNextPeriodStart("2026-01-01", 28))).toBe("2026-02-26");
  });

  it("returns today when a period is predicted today", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 0, 29, 9));
    expect(toIsoDate(getNextPeriodStart("2026-01-01", 28))).toBe("2026-01-29");
  });
});

describe("buildMonthGrid", () => {
  it("builds 6 weeks starting on Monday", () => {
    const grid = buildMonthGrid(new Date(2026, 0, 15));
    expect(grid).toHaveLength(42);
    expect(grid[0]!.iso).toBe("2025-12-29");
    expect(grid[0]!.date.getDay()).toBe(1);
    expect(grid.filter((cell) => cell.inMonth)).toHaveLength(31);
  });
});
