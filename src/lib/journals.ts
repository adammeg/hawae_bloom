import { z } from "zod";
import { tJourneys as t } from "@/src/i18n/texts/journeys";

/**
 * Life-stage journals (pregnancy, postpartum, menopause). Stored only on the
 * phone (encrypted health store), never sent to the server and never
 * rewarded: completing a journal entry gives no game advantage.
 */
export const JOURNALS_SCHEMA_VERSION = 1;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const scale5 = z.number().int().min(1).max(5);
const notes = z.string().max(1000).optional();

export const pregnancyEntrySchema = z.object({
  id: z.string(),
  date: isoDate,
  wellbeing: scale5,
  energy: scale5.optional(),
  notes,
});
export const postpartumEntrySchema = z.object({
  id: z.string(),
  date: isoDate,
  mood: scale5,
  sleepHours: z.number().min(0).max(24).optional(),
  bleeding: z.enum(["none", "light", "moderate", "heavy"]).optional(),
  pain: z.number().int().min(0).max(10).optional(),
  /** Optional and never judged: the user chooses whether to note it. */
  feeding: z.enum(["breast", "bottle", "mixed"]).optional(),
  notes,
});
export const menopauseEntrySchema = z.object({
  id: z.string(),
  date: isoDate,
  hotFlashes: z.number().int().min(0).max(50),
  hotFlashIntensity: z.number().int().min(0).max(3),
  sleepQuality: scale5,
  mood: scale5,
  vaginalDryness: z.boolean(),
  painDuringSex: z.boolean(),
  urinaryUrgency: z.boolean(),
  bleeding: z.boolean(),
  notes,
});

/** One session of felt movements: taps counted from a start time. */
export const movementSessionSchema = z.object({
  id: z.string(),
  startedAt: z.number(),
  count: z.number().int().min(0).max(1000),
  /** Time of the tenth movement, noted without any verdict. */
  tenthAt: z.number().optional(),
  endedAt: z.number().optional(),
});
export const contractionSchema = z.object({ startedAt: z.number(), endedAt: z.number().optional() });

export const feedSchema = z.object({ at: z.number(), kind: z.enum(["left", "right", "bottle", "diaper"]) });
export const babySchema = z.object({
  birthDate: isoDate.optional(),
  feeds: z.array(feedSchema).default([]),
  /** Visits of the vaccine calendar ticked by the mother. */
  vaccinesDone: z.array(z.string()).default([]),
});

/** What she noted in "Faire le point": subjects, how much it weighs, since when. No sensitive event is kept. */
export const intimacyCheckInSchema = z.object({
  id: z.string(),
  date: isoDate,
  topics: z.array(z.string()).max(20),
  weight: scale5.optional(),
  since: z.enum(["days", "weeks", "months", "always"]).optional(),
});
/** "Le chemin du jasmin": what she did and wrote. No penetration, success or failure is ever recorded. */
export const jasmineSchema = z.object({
  started: z.boolean().default(false),
  /** Time taken for herself: one a day and per step at most. */
  moments: z.array(z.object({ date: isoDate, step: z.string() })).default([]),
  /** How difficult each situation of the ladder feels, by its id. */
  levels: z.record(z.string(), scale5).default({}),
  tries: z.array(z.object({ date: isoDate, item: z.string(), before: scale5, after: scale5 })).default([]),
  thought: z.string().max(500).default(""),
  reply: z.string().max(500).default(""),
});
const emptyJasmine = () => ({ started: false, moments: [], levels: {}, tries: [], thought: "", reply: "" });

export const intimacySchema = z.object({
  jasmine: jasmineSchema.default(emptyJasmine),
  checkIns: z.array(intimacyCheckInSchema).default([]),
  /** Ids of the questions ticked for the consultation. */
  questions: z.array(z.string()).default([]),
  notes: z.string().max(2000).default(""),
  favorites: z.array(z.string()).default([]),
});

export const journalsSchema = z.object({
  intimacy: intimacySchema.default(emptyIntimacy),
  baby: babySchema.default({ feeds: [], vaccinesDone: [] }),
  movements: z.array(movementSessionSchema).default([]),
  contractions: z.array(contractionSchema).default([]),
  pregnancy: z.array(pregnancyEntrySchema),
  postpartum: z.array(postpartumEntrySchema),
  menopause: z.array(menopauseEntrySchema),
  /** Questions to bring to the next consultation (pregnancy, postpartum, menopause). */
  consultationQuestions: z.object({
    pregnancy: z.string().max(2000),
    postpartum: z.string().max(2000),
    menopause: z.string().max(2000),
  }),
});

export type Journals = z.infer<typeof journalsSchema>;
export type PregnancyEntry = z.infer<typeof pregnancyEntrySchema>;
export type PostpartumEntry = z.infer<typeof postpartumEntrySchema>;
export type MenopauseEntry = z.infer<typeof menopauseEntrySchema>;
export type MovementSession = z.infer<typeof movementSessionSchema>;
export type Contraction = z.infer<typeof contractionSchema>;
export type Feed = z.infer<typeof feedSchema>;
export type IntimacyCheckIn = z.infer<typeof intimacyCheckInSchema>;
export type Intimacy = z.infer<typeof intimacySchema>;
export type Jasmine = z.infer<typeof jasmineSchema>;

function emptyIntimacy(): z.infer<typeof intimacySchema> {
  return { jasmine: emptyJasmine(), checkIns: [], questions: [], notes: "", favorites: [] };
}

export function emptyJournals(): Journals {
  return {
    intimacy: emptyIntimacy(),
    baby: { feeds: [], vaccinesDone: [] },
    movements: [],
    contractions: [],
    pregnancy: [],
    postpartum: [],
    menopause: [],
    consultationQuestions: { pregnancy: "", postpartum: "", menopause: "" },
  };
}

/** Throws on invalid data (the caller must not overwrite what it could not read). */
export function parseJournals(raw: string): Journals {
  const parsed = JSON.parse(raw) as { schemaVersion?: number; data?: unknown };
  if (parsed.schemaVersion !== JOURNALS_SCHEMA_VERSION)
    throw new Error(`Unsupported journals version ${String(parsed.schemaVersion)}`);
  return journalsSchema.parse(parsed.data);
}

export function serializeJournals(journals: Journals): string {
  return JSON.stringify({ schemaVersion: JOURNALS_SCHEMA_VERSION, data: journals });
}

/** One entry per day: a new entry for the same date replaces the previous one. */
export function upsertEntry<T extends { date: string }>(entries: readonly T[], entry: T): T[] {
  return [entry, ...entries.filter((item) => item.date !== entry.date)]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 730);
}

// ---------------------------------------------------------------------------
// Warning signs (information only: never a diagnosis)
// ---------------------------------------------------------------------------

export type JournalAlert = { level: "contact" | "urgent"; message: string };

/** Works on a draft too, so urgent signs show as soon as they are selected, before saving. */
export function postpartumAlerts(entry: Partial<PostpartumEntry>): JournalAlert[] {
  const alerts: JournalAlert[] = [];
  if (entry.bleeding === "heavy")
    alerts.push({
      level: "urgent",
      message: t("alertHeavyBleeding"),
    });
  if (entry.pain !== undefined && entry.pain >= 8)
    alerts.push({
      level: "contact",
      message: t("alertStrongPain"),
    });
  if (entry.mood !== undefined && entry.mood <= 2)
    alerts.push({
      level: "contact",
      message: t("alertPpMood"),
    });
  return alerts;
}

export function menopauseAlerts(entry: MenopauseEntry, monthsWithoutPeriod: number | null): JournalAlert[] {
  const alerts: JournalAlert[] = [];
  if (entry.bleeding && monthsWithoutPeriod !== null && monthsWithoutPeriod >= 12) {
    alerts.push({
      level: "contact",
      message: t("alertPostmenoBleeding"),
    });
  }
  if (entry.mood <= 2)
    alerts.push({
      level: "contact",
      message: t("alertMenoMood"),
    });
  return alerts;
}

// ---------------------------------------------------------------------------
// Menopause summary for the gynaecologist
// ---------------------------------------------------------------------------

export type MenopauseSummary = {
  from: string;
  to: string;
  days: number;
  averageHotFlashes: number;
  maxHotFlashIntensity: number;
  averageSleepQuality: number;
  averageMood: number;
  daysWithVaginalDryness: number;
  daysWithPainDuringSex: number;
  daysWithUrinaryUrgency: number;
  daysWithBleeding: number;
};

const round1 = (value: number) => Math.round(value * 10) / 10;

export function summariseMenopause(entries: readonly MenopauseEntry[], to: string, days = 90): MenopauseSummary | null {
  const toDate = new Date(`${to}T12:00:00`);
  const fromDate = new Date(toDate.getTime() - (days - 1) * 86_400_000);
  const from = fromDate.toISOString().slice(0, 10);
  const inRange = entries.filter((entry) => entry.date >= from && entry.date <= to);
  if (!inRange.length) return null;
  const average = (pick: (entry: MenopauseEntry) => number) =>
    round1(inRange.reduce((sum, entry) => sum + pick(entry), 0) / inRange.length);
  const count = (pick: (entry: MenopauseEntry) => boolean) => inRange.filter(pick).length;
  return {
    from,
    to,
    days: inRange.length,
    averageHotFlashes: average((entry) => entry.hotFlashes),
    maxHotFlashIntensity: Math.max(...inRange.map((entry) => entry.hotFlashIntensity)),
    averageSleepQuality: average((entry) => entry.sleepQuality),
    averageMood: average((entry) => entry.mood),
    daysWithVaginalDryness: count((entry) => entry.vaginalDryness),
    daysWithPainDuringSex: count((entry) => entry.painDuringSex),
    daysWithUrinaryUrgency: count((entry) => entry.urinaryUrgency),
    daysWithBleeding: count((entry) => entry.bleeding),
  };
}
