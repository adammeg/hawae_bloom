import type { Contraction, MovementSession } from "@/src/lib/journals";

/**
 * Movement counter and contraction timer. They never reassure: there is no
 * "normal" number, and a woman who worries calls whatever the app shows.
 */
export const MOVEMENT_HISTORY = 60;
export const CONTRACTION_HISTORY = 200;
/** A contraction left running longer than this was forgotten, not timed. */
export const CONTRACTION_MAX_MS = 5 * 60_000;
const HOUR = 3_600_000;

export function addMovement(sessions: readonly MovementSession[], now: number): MovementSession[] {
  const [current, ...older] = sessions;
  // A session left open for more than two hours is closed: a new one starts.
  if (!current || current.endedAt || now - current.startedAt > 2 * HOUR)
    return [{ id: String(now), startedAt: now, count: 1 }, ...sessions].slice(0, MOVEMENT_HISTORY);
  const count = current.count + 1;
  return [{ ...current, count, tenthAt: count === 10 ? now : current.tenthAt }, ...older];
}

export const minutesBetween = (from: number, to: number) => Math.max(0, Math.round((to - from) / 60_000));

export function toggleContraction(list: readonly Contraction[], now: number): Contraction[] {
  const [last, ...older] = list;
  if (last && !last.endedAt && now - last.startedAt <= CONTRACTION_MAX_MS) return [{ ...last, endedAt: now }, ...older];
  // A forgotten one is dropped rather than recorded with a false duration.
  const kept = last && !last.endedAt ? older : list;
  return [{ startedAt: now }, ...kept].slice(0, CONTRACTION_HISTORY);
}

export type ContractionSummary = {
  count: number;
  averageSeconds: number | null;
  averageIntervalMinutes: number | null;
};

/** Contractions started during the last hour: how many, how long, how far apart (start to start). */
export function lastHourSummary(list: readonly Contraction[], now: number): ContractionSummary {
  const recent = list.filter((item) => item.startedAt > now - HOUR && item.startedAt <= now);
  const durations = recent.flatMap((item) => (item.endedAt ? [(item.endedAt - item.startedAt) / 1000] : []));
  const average = (values: number[]) =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const intervals = recent.slice(1).map((item, index) => (recent[index]!.startedAt - item.startedAt) / 60_000);
  const seconds = average(durations);
  const interval = average(intervals);
  return {
    count: recent.length,
    averageSeconds: seconds === null ? null : Math.round(seconds),
    averageIntervalMinutes: interval === null ? null : Math.round(interval * 10) / 10,
  };
}

/**
 * When to push the call to the maternity unit, deliberately early. Before 37
 * weeks (or with an unknown term), four contractions in an hour are enough.
 */
export function contractionAlert(summary: ContractionSummary, weeks: number | null): "preterm" | "close" | null {
  if ((weeks === null || weeks < 37) && summary.count >= 4) return "preterm";
  if (summary.count >= 6 && summary.averageIntervalMinutes !== null && summary.averageIntervalMinutes <= 5.5)
    return "close";
  return null;
}
