import { daysBetween, fromIsoDate } from "@/src/lib/dates";

/** Number of period starts kept (about two years). */
export const MAX_PERIOD_HISTORY = 24;
/** Cycles outside this range are ignored when computing the average (missed entry, data error…). */
const MIN_COUNTED_CYCLE = 15;
const MAX_COUNTED_CYCLE = 60;
/** Number of most recent cycles used for the average. */
const AVERAGE_OVER = 6;

/**
 * Adds a period start to the history (most recent first). A date within
 * 10 days of an existing entry replaces it: it is a correction of the same
 * period, not a new one.
 */
export function addPeriodStart(history: string[], date: string): string[] {
  const kept = history.filter((item) => Math.abs(daysBetween(fromIsoDate(item), fromIsoDate(date))) > 10);
  return [date, ...kept].sort((a, b) => b.localeCompare(a)).slice(0, MAX_PERIOD_HISTORY);
}

export function removePeriodStart(history: string[], date: string): string[] {
  return history.filter((item) => item !== date);
}

export type CycleStats = {
  /** Lengths of the counted cycles, most recent first. */
  lengths: number[];
  /** Rounded average, or null with fewer than 2 counted cycles. */
  averageLength: number | null;
  /** Difference between the longest and the shortest counted cycle. */
  variation: number | null;
};

export function cycleStats(history: string[]): CycleStats {
  const sorted = [...history].sort((a, b) => b.localeCompare(a));
  const lengths: number[] = [];
  for (let index = 0; index < sorted.length - 1 && lengths.length < AVERAGE_OVER; index += 1) {
    const length = daysBetween(fromIsoDate(sorted[index + 1]!), fromIsoDate(sorted[index]!));
    if (length >= MIN_COUNTED_CYCLE && length <= MAX_COUNTED_CYCLE) lengths.push(length);
  }
  if (lengths.length < 2) return { lengths, averageLength: null, variation: null };
  const average = Math.round(lengths.reduce((sum, value) => sum + value, 0) / lengths.length);
  return { lengths, averageLength: average, variation: Math.max(...lengths) - Math.min(...lengths) };
}

/**
 * Cycle length used for predictions: the average of the recorded cycles when
 * at least two are known, otherwise the length set by the patient.
 */
export function predictionCycleLength(settings: { cycleLength: number; periodHistory: string[] }): number {
  const average = cycleStats(settings.periodHistory).averageLength;
  return average === null ? settings.cycleLength : Math.min(45, Math.max(20, average));
}
