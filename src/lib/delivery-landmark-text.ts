import { deliveryLandmark, type PregnancySituation } from "@/src/lib/care-timeline";
import { tTransitions as t } from "@/src/i18n/texts/transitions";

/**
 * One line for the term or the usual delivery landmark of the situation
 * reported by the care team. The team always decides the actual date.
 */
export function deliveryLandmarkText(
  lastPeriodStart: string,
  situation: PregnancySituation,
  formatDate: (date: Date) => string,
): string {
  const landmark = deliveryLandmark(lastPeriodStart, situation);
  if (situation === "standard") return t("termLine", { date: formatDate(landmark.from) });
  if (landmark.fromDays === landmark.toDays)
    return t("landmarkLine", { weeks: gestationalAge(landmark.fromDays), date: formatDate(landmark.from) });
  return t("landmarkRange", {
    from: gestationalAge(landmark.fromDays),
    to: gestationalAge(landmark.toDays),
    fromDate: formatDate(landmark.from),
    toDate: formatDate(landmark.to),
  });
}

/** "38 SA + 6 j", or "38 SA" for whole weeks. */
function gestationalAge(days: number): string {
  const weeks = Math.floor(days / 7);
  return days % 7 ? t("ageWeeksDays", { weeks, days: days % 7 }) : t("ageWeeks", { weeks });
}
