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
  if (landmark.fromWeeks === landmark.toWeeks)
    return t("landmarkLine", { weeks: landmark.fromWeeks, date: formatDate(landmark.from) });
  return t("landmarkRange", {
    from: landmark.fromWeeks,
    to: landmark.toWeeks,
    fromDate: formatDate(landmark.from),
    toDate: formatDate(landmark.to),
  });
}
