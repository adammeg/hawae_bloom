import { addFeed, ageDate, lastDay, vaccineSchedule } from "@/src/lib/baby";
import { toIsoDate } from "@/src/lib/dates";
import { partnerMessage } from "@/src/lib/partner-message";

it("counts feeds and wet nappies over the last 24 hours", () => {
  let feeds = addFeed([], "left", 0);
  feeds = addFeed(feeds, "bottle", 90_000_000);
  feeds = addFeed(feeds, "diaper", 91_000_000);
  expect(lastDay(feeds, 92_000_000)).toEqual({ feeds: 1, diapers: 1, lastFeedAt: 90_000_000 });
});

it("dates each vaccine visit from the birth, including month ends", () => {
  expect(toIsoDate(ageDate("2026-12-31", 2))).toBe("2027-02-28");
  const schedule = vaccineSchedule("2027-01-15");
  expect(schedule.map((visit) => visit.months)).toEqual([0, 2, 3, 4, 6, 11, 12, 18, 72]);
  expect(toIsoDate(schedule[1]!.date)).toBe("2027-03-15");
});

it("shares only what was ticked, and nothing when nothing is ticked", () => {
  const parts = [
    { id: "week", text: "Semaine 20" },
    { id: "date", text: "Rendez-vous lundi" },
  ];
  expect(partnerMessage(parts, new Set(["week"]), "Hawae Bloom")).toBe("Semaine 20\n\nHawae Bloom");
  expect(partnerMessage(parts, new Set<string>(), "Hawae Bloom")).toBeNull();
});
