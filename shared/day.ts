/**
 * Calendar day of the patients' country. The mission of the day, the history
 * dates and the daily statistics change at midnight in Tunis, not in UTC
 * (Tunisia is UTC+1 all year, without daylight saving time).
 */
export const PATIENT_TIME_ZONE = "Africa/Tunis";

/** The calendar day (YYYY-MM-DD) of `date` in `timeZone`. */
export function dayIn(date: Date, timeZone: string = PATIENT_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(date)
    .reduce<Record<string, string>>((all, part) => ({ ...all, [part.type]: part.value }), {});
  return `${parts.year}-${parts.month}-${parts.day}`;
}
