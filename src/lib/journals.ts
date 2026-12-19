import { z } from "zod";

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

export const journalsSchema = z.object({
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

export function emptyJournals(): Journals {
  return {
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
      message:
        "Un saignement très abondant après l'accouchement est un signe d'alerte : appelez les urgences ou votre maternité sans attendre.",
    });
  if (entry.pain !== undefined && entry.pain >= 8)
    alerts.push({
      level: "contact",
      message: "Une douleur forte doit être évaluée rapidement par votre sage-femme ou votre médecin.",
    });
  if (entry.mood !== undefined && entry.mood <= 2)
    alerts.push({
      level: "contact",
      message:
        "Si ce moral difficile dure plus de deux semaines, ou si vous avez des idées noires, parlez-en sans attendre. Vous n'êtes pas seule, et cela se soigne.",
    });
  return alerts;
}

export function menopauseAlerts(entry: MenopauseEntry, monthsWithoutPeriod: number | null): JournalAlert[] {
  const alerts: JournalAlert[] = [];
  if (entry.bleeding && monthsWithoutPeriod !== null && monthsWithoutPeriod >= 12) {
    alerts.push({
      level: "contact",
      message: "Un saignement après 12 mois sans règles doit toujours être signalé à votre médecin.",
    });
  }
  if (entry.mood <= 2)
    alerts.push({
      level: "contact",
      message: "Si votre moral reste bas, parlez-en à votre médecin. En cas d'idées noires, appelez les urgences.",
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
