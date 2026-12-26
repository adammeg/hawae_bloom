import { RAMADAN_TEXTS, RAMADAN_TOPICS, ramadanSections } from "@/shared/catalog/ramadan";
import { nextRamadan } from "@/src/lib/ramadan";

const day = (iso: string) => new Date(`${iso}T09:00:00`);

describe("nextRamadan", () => {
  it("counts the days before the next Ramadan", () => {
    expect(nextRamadan(day("2026-12-23"))).toMatchObject({ daysUntil: 47, ongoing: false });
  });

  it("is ongoing from the first to the thirtieth day, then moves to the next year", () => {
    expect(nextRamadan(day("2027-02-08"))).toMatchObject({ daysUntil: 0, ongoing: true });
    expect(nextRamadan(day("2027-03-09"))?.ongoing).toBe(true);
    expect(nextRamadan(day("2027-03-10"))?.start.getFullYear()).toBe(2028);
  });

  it("returns nothing once the calendar is exhausted", () => {
    expect(nextRamadan(day("2040-01-01"))).toBeNull();
  });
});

describe("Ramadan guide", () => {
  it("has one section per situation and the same warning signs in every language", () => {
    for (const language of ["fr", "en", "ar", "aeb"] as const) {
      expect(ramadanSections(language)).toHaveLength(RAMADAN_TOPICS.length);
      expect(RAMADAN_TEXTS[language].warningSigns).toHaveLength(RAMADAN_TEXTS.fr.warningSigns.length);
    }
  });
});
