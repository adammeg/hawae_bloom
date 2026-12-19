import { isReminderDueOn, parseFrenchDate, reminderDateTime } from "@/src/lib/reminders";
import type { DailyReminder } from "@/src/types/patient";

const base: DailyReminder = {
  id: "r",
  title: "Acide folique",
  time: "08:30",
  type: "medication",
  frequency: "daily",
  startDate: "2026-03-02",
  enabled: true,
};

describe("parseFrenchDate", () => {
  it("parses JJ/MM/AAAA", () => {
    const date = parseFrenchDate("05/03/2026")!;
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 2, 5]);
  });

  it("rejects impossible or badly formatted dates", () => {
    expect(parseFrenchDate("31/02/2026")).toBeNull();
    expect(parseFrenchDate("2026-03-05")).toBeNull();
    expect(parseFrenchDate("5/3/2026")).toBeNull();
  });
});

describe("reminderDateTime", () => {
  it("combines the start date and the local time", () => {
    const date = reminderDateTime(base);
    expect([date.getDate(), date.getHours(), date.getMinutes()]).toEqual([2, 8, 30]);
  });
});

describe("isReminderDueOn", () => {
  const on = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

  it("is never due before its start date or when disabled", () => {
    expect(isReminderDueOn(base, on(2026, 3, 1))).toBe(false);
    expect(isReminderDueOn({ ...base, enabled: false }, on(2026, 3, 5))).toBe(false);
  });

  it("handles each frequency", () => {
    expect(isReminderDueOn(base, on(2026, 3, 20))).toBe(true);
    expect(isReminderDueOn({ ...base, frequency: "once" }, on(2026, 3, 2))).toBe(true);
    expect(isReminderDueOn({ ...base, frequency: "once" }, on(2026, 3, 3))).toBe(false);
    // 2 March 2026 is a Monday.
    expect(isReminderDueOn({ ...base, frequency: "weekly" }, on(2026, 3, 9))).toBe(true);
    expect(isReminderDueOn({ ...base, frequency: "weekly" }, on(2026, 3, 10))).toBe(false);
    expect(isReminderDueOn({ ...base, frequency: "monthly" }, on(2026, 4, 2))).toBe(true);
    expect(isReminderDueOn({ ...base, frequency: "monthly" }, on(2026, 4, 3))).toBe(false);
  });
});
