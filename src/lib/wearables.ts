import { addDays, daysBetween, fromIsoDate, toIsoDate } from "@/src/lib/dates";

/**
 * Watches and rings: what Bloom does with the samples read from Apple Health
 * or Health Connect. Pure functions, no access to the phone here.
 *
 * These are wellness landmarks shown as they are: no diagnosis, no alert, no
 * ovulation date and no contraceptive use is derived from them.
 */
export type WearableSamples = {
  /** Time actually asleep, possibly cut in stages and written by several apps. */
  sleep: { start: Date; end: Date }[];
  /** Skin temperature at night: in °C, or already a difference from the usual one (relative). */
  temperature: { at: Date; celsius: number; relative: boolean }[];
  restingHeartRate: { at: Date; bpm: number }[];
  /** Totals per day, already without double counting between phone and watch. */
  steps: { day: string; count: number }[];
  /** Days with menstrual bleeding (intermenstrual bleeding is never read). */
  bleedingDays: string[];
};

export type WearableSource = {
  name: "apple" | "android" | "example";
  /** "install": Health Connect is missing or too old on this phone. */
  availability: () => Promise<"ready" | "install" | "unsupported">;
  /** Shows the system's permission screen. False only when we know that everything was refused. */
  connect: () => Promise<boolean>;
  read: (now: Date) => Promise<WearableSamples>;
  /** Opens the system screen where access is changed, when there is one. */
  openSettings?: () => void;
  install?: () => void;
  disconnect: () => Promise<void>;
};

/** Nights shown on the temperature curve. Health Connect opens 30 days of history. */
export const WINDOW_DAYS = 30;
/** Fewer nights than this do not make a usual temperature. */
export const MIN_TEMPERATURE_NIGHTS = 7;
/** Same tolerance as the cycle history: closer dates belong to the same period. */
const SAME_PERIOD_DAYS = 10;

const HOUR = 3_600_000;
/** Longer awake than this, it is another sleep (nap, or sleep after suhoor). */
const SLEEP_GAP = 2 * HOUR;

export type DayValue = { day: string; value: number };

/** Minutes asleep for each day of waking up. Overlapping sources are counted once. */
export function sleepByDay(samples: WearableSamples["sleep"]): DayValue[] {
  const sorted = samples
    .filter(({ start, end }) => end.getTime() > start.getTime())
    .map(({ start, end }) => ({ start: start.getTime(), end: end.getTime() }))
    .sort((a, b) => a.start - b.start);
  const sleeps: { end: number; asleep: number }[] = [];
  for (const { start, end } of sorted) {
    const current = sleeps[sleeps.length - 1];
    if (!current || start - current.end > SLEEP_GAP) {
      sleeps.push({ end, asleep: end - start });
    } else if (end > current.end) {
      current.asleep += end - Math.max(start, current.end);
      current.end = end;
    }
  }
  const days = new Map<string, number>();
  for (const { end, asleep } of sleeps) {
    const day = toIsoDate(new Date(end));
    days.set(day, (days.get(day) ?? 0) + asleep);
  }
  return [...days]
    .map(([day, asleep]) => ({ day, value: Math.round(asleep / 60_000) }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => a.day.localeCompare(b.day));
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

function meanByDay(items: { at: Date; value: number }[]): DayValue[] {
  const days = new Map<string, number[]>();
  for (const { at, value } of items) {
    if (!Number.isFinite(value)) continue;
    const day = toIsoDate(at);
    days.set(day, [...(days.get(day) ?? []), value]);
  }
  return [...days]
    .map(([day, values]) => ({ day, value: values.reduce((sum, value) => sum + value, 0) / values.length }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * Difference of each night from her own usual temperature (median of the
 * window), in °C. Empty until there are enough nights. The two kinds of values
 * (absolute, relative) are never mixed: the better filled one is used.
 */
export function temperatureCurve(samples: WearableSamples["temperature"]): { nights: DayValue[]; known: number } {
  const plausible = samples.filter(({ celsius, relative }) =>
    relative ? Math.abs(celsius) <= 5 : celsius >= 28 && celsius <= 42,
  );
  const [absolute, relative] = [false, true].map((kind) =>
    meanByDay(plausible.filter((item) => item.relative === kind).map(({ at, celsius }) => ({ at, value: celsius }))),
  ) as [DayValue[], DayValue[]];
  const nights = relative.length > absolute.length ? relative : absolute;
  if (nights.length < MIN_TEMPERATURE_NIGHTS) return { nights: [], known: nights.length };
  const usual = median(nights.map(({ value }) => value));
  return {
    nights: nights.map(({ day, value }) => ({ day, value: Math.round((value - usual) * 100) / 100 })),
    known: nights.length,
  };
}

export function restingHeartByDay(samples: WearableSamples["restingHeartRate"]): DayValue[] {
  return meanByDay(samples.filter(({ bpm }) => bpm >= 30 && bpm <= 200).map(({ at, bpm }) => ({ at, value: bpm }))).map(
    ({ day, value }) => ({ day, value: Math.round(value) }),
  );
}

/** The seven days ending today; null when nothing was recorded that day. */
export function lastWeek(values: DayValue[], today: string): { day: string; value: number | null }[] {
  const byDay = new Map(values.map(({ day, value }) => [day, value]));
  return Array.from({ length: 7 }, (_, index) => {
    const day = toIsoDate(addDays(today, index - 6));
    return { day, value: byDay.get(day) ?? null };
  });
}

export function average(values: { value: number | null }[]): number | null {
  const known = values.flatMap(({ value }) => (value === null ? [] : [value]));
  return known.length ? Math.round(known.reduce((sum, value) => sum + value, 0) / known.length) : null;
}

export type PeriodContext = {
  careMode: "cycle" | "pregnancy" | "pma";
  /** Postmenopausal bleeding is not a period: it must be seen by a doctor. */
  menopause: boolean;
  periodHistory: string[];
  /** Birth or end of a pregnancy: the bleeding that follows is not a period. */
  pregnancyOver: string | null;
  ignored: string[];
  today: string;
};

/** Six weeks after a birth or the end of a pregnancy. */
const AFTER_PREGNANCY_DAYS = 42;
/** Bleeding after twelve months without a period needs a doctor, not a calendar entry. */
const NO_PERIOD_DAYS = 365;

/**
 * Period starts noted in another app and unknown to Bloom, most recent first.
 * They are only offered: the patient decides. Nothing is offered where bleeding
 * has another meaning: pregnancy and the six weeks after it, assisted
 * reproduction, menopause, or twelve months without a period.
 */
export function periodsToOffer(bleedingDays: string[], context: PeriodContext): string[] {
  if (context.careMode !== "cycle" || context.menopause) return [];
  const last = [...context.periodHistory].sort().at(-1);
  const since = (from: string, to: string) => daysBetween(fromIsoDate(from), fromIsoDate(to));
  const windowStart = toIsoDate(addDays(context.today, -WINDOW_DAYS));
  const days = [...new Set(bleedingDays)].filter((day) => day <= context.today).sort();
  const starts: string[] = [];
  let previous: string | null = null;
  for (const day of days) {
    if (!previous || since(previous, day) > SAME_PERIOD_DAYS) starts.push(day);
    previous = day;
  }
  const near = (a: string, b: string) => Math.abs(since(a, b)) <= SAME_PERIOD_DAYS;
  return starts
    .filter(
      (start) =>
        // At the very edge of what the phone lets us read, the real first day may be earlier.
        since(windowStart, start) > 1 &&
        !(last && since(last, start) >= NO_PERIOD_DAYS) &&
        !(context.pregnancyOver && since(context.pregnancyOver, start) < AFTER_PREGNANCY_DAYS) &&
        !context.periodHistory.some((known) => near(known, start)) &&
        !context.ignored.some((ignored) => near(ignored, start)),
    )
    .reverse();
}

// -------------------------------------------------------------- Saved choice

/** All that is kept: the choice to connect and the dates she declined. Measurements are read again each time. */
export type WearableChoice = { connected: boolean; ignoredPeriods: string[] };
export const NO_CHOICE: WearableChoice = { connected: false, ignoredPeriods: [] };

export function parseWearableChoice(raw: string | null): WearableChoice {
  try {
    const stored = raw ? (JSON.parse(raw) as Partial<WearableChoice>) : {};
    return {
      connected: stored.connected === true,
      ignoredPeriods: Array.isArray(stored.ignoredPeriods)
        ? stored.ignoredPeriods.filter((day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)).slice(0, 24)
        : [],
    };
  } catch {
    return NO_CHOICE;
  }
}
