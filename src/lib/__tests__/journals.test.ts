import { pregnancyWeekGuide, PREGNANCY_WEEKS } from "@/shared/catalog/pregnancy-weeks";
import {
  emptyJournals,
  menopauseAlerts,
  parseJournals,
  postpartumAlerts,
  serializeJournals,
  summariseMenopause,
  upsertEntry,
  type MenopauseEntry,
  type PostpartumEntry,
} from "@/src/lib/journals";

const menopause = (date: string, patch: Partial<MenopauseEntry> = {}): MenopauseEntry => ({
  id: date,
  date,
  hotFlashes: 4,
  hotFlashIntensity: 2,
  sleepQuality: 3,
  mood: 4,
  vaginalDryness: false,
  painDuringSex: false,
  urinaryUrgency: false,
  bleeding: false,
  ...patch,
});

describe("life-stage journals", () => {
  it("round-trips through the versioned format and rejects unknown versions", () => {
    const journals = { ...emptyJournals(), menopause: [menopause("2026-12-01")] };
    expect(parseJournals(serializeJournals(journals))).toEqual(journals);
    expect(() => parseJournals(JSON.stringify({ schemaVersion: 99, data: journals }))).toThrow();
    expect(() =>
      parseJournals(JSON.stringify({ schemaVersion: 1, data: { ...journals, menopause: [{ date: "x" }] } })),
    ).toThrow();
  });

  it("keeps one entry per day, most recent first", () => {
    const entries = upsertEntry(
      upsertEntry([menopause("2026-12-01")], menopause("2026-12-03")),
      menopause("2026-12-01", { hotFlashes: 9 }),
    );
    expect(entries.map((entry) => [entry.date, entry.hotFlashes])).toEqual([
      ["2026-12-03", 4],
      ["2026-12-01", 9],
    ]);
  });

  it("flags heavy postpartum bleeding as urgent, without diagnosing", () => {
    const entry: PostpartumEntry = { id: "a", date: "2026-12-01", mood: 4, bleeding: "heavy" };
    expect(postpartumAlerts(entry).map((alert) => alert.level)).toEqual(["urgent"]);
    expect(postpartumAlerts({ ...entry, bleeding: "light" })).toEqual([]);
  });

  it("never judges the feeding choice", () => {
    for (const feeding of ["breast", "bottle", "mixed"] as const)
      expect(postpartumAlerts({ id: "a", date: "2026-12-01", mood: 4, feeding })).toEqual([]);
  });

  it("flags bleeding after 12 months without periods", () => {
    expect(menopauseAlerts(menopause("2026-12-01", { bleeding: true }), 14)).toHaveLength(1);
    expect(menopauseAlerts(menopause("2026-12-01", { bleeding: true }), 3)).toHaveLength(0);
  });

  it("summarises the menopause journal for the gynaecologist", () => {
    const summary = summariseMenopause(
      [
        menopause("2026-12-10", { hotFlashes: 6, vaginalDryness: true }),
        menopause("2026-12-01", { hotFlashes: 2 }),
        menopause("2026-01-01"),
      ],
      "2026-12-19",
      90,
    )!;
    expect(summary.days).toBe(2);
    expect(summary.averageHotFlashes).toBe(4);
    expect(summary.daysWithVaginalDryness).toBe(1);
    expect(summariseMenopause([], "2026-12-19")).toBeNull();
  });
});

describe("weekly pregnancy guide", () => {
  it("covers every week from 0 to 43 without gaps", () => {
    for (let week = 0; week <= 43; week += 1) expect(pregnancyWeekGuide(week)).toBeDefined();
    expect(PREGNANCY_WEEKS.every((guide) => guide.references.length > 0)).toBe(true);
  });
});
