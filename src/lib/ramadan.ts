import { addDays, toIsoDate } from "@/src/lib/dates";

/**
 * Estimated first days of Ramadan (astronomical calendar). The official date in
 * Tunisia is announced after the crescent sighting, so the screen says "about".
 * Add the following years before they run out.
 */
export const RAMADAN_STARTS = ["2027-02-08", "2028-01-28", "2029-01-16", "2030-01-06", "2030-12-26"];

/** The home screen starts to talk about Ramadan this long before (time to consult). */
export const RAMADAN_NOTICE_DAYS = 60;

export type RamadanPeriod = { start: Date; end: Date; daysUntil: number; ongoing: boolean };

/** The current or next Ramadan, or null once the table is exhausted. */
export function nextRamadan(today: Date = new Date()): RamadanPeriod | null {
  const todayIso = toIsoDate(today);
  for (const iso of RAMADAN_STARTS) {
    const start = new Date(`${iso}T12:00:00`);
    const end = addDays(start, 29);
    if (toIsoDate(end) < todayIso) continue;
    const daysUntil = Math.round((start.getTime() - new Date(`${todayIso}T12:00:00`).getTime()) / 86_400_000);
    return { start, end, daysUntil: Math.max(0, daysUntil), ongoing: daysUntil <= 0 };
  }
  return null;
}
