import { VACCINE_VISITS } from "@/shared/catalog/vaccines";
import type { Feed } from "@/src/lib/journals";

export const FEED_HISTORY = 1000;

export function addFeed(feeds: readonly Feed[], kind: Feed["kind"], at: number): Feed[] {
  return [{ at, kind }, ...feeds].slice(0, FEED_HISTORY);
}

export function lastDay(feeds: readonly Feed[], now: number) {
  const recent = feeds.filter((feed) => feed.at > now - 86_400_000 && feed.at <= now);
  const diapers = recent.filter((feed) => feed.kind === "diaper").length;
  return { feeds: recent.length - diapers, diapers, lastFeedAt: recent.find((feed) => feed.kind !== "diaper")?.at };
}

/** Adds months to a birth date, staying at the end of shorter months. */
export function ageDate(birthIso: string, months: number): Date {
  const birth = new Date(`${birthIso}T12:00:00`);
  const date = new Date(birth.getFullYear(), birth.getMonth() + months, 1, 12);
  const lastOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(birth.getDate(), lastOfMonth));
  return date;
}

export function vaccineSchedule(birthIso: string) {
  return VACCINE_VISITS.map((visit) => ({ ...visit, date: ageDate(birthIso, visit.months) }));
}
