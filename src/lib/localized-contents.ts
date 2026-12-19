import { EDUCATION_CONTENTS_BY_SLUG, translationOf } from "@/shared/catalog";
import { pregnancyGuideSections, type PregnancyWeekGuide, PREGNANCY_WEEKS } from "@/shared/catalog/pregnancy-weeks";
import { pregnancyGuideTranslation, pregnancyWeeksIn } from "@/shared/catalog/translations/pregnancy-weeks";
import type { EducationContent } from "@/shared/types";
import { LANGUAGE } from "@/src/i18n/core";

/**
 * Bundled education texts shown directly in the journeys, in the interface
 * language (French is the reviewed reference; the other languages are in
 * medical review, like the sheets on the server).
 */
export function localizedWarningSigns(slug: string): string[] {
  return translationOf(slug, LANGUAGE)?.warningSigns ?? EDUCATION_CONTENTS_BY_SLUG.get(slug)?.warningSigns ?? [];
}

export function localizedPregnancyWeekGuide(weeks: number): PregnancyWeekGuide | undefined {
  const guides = LANGUAGE === "fr" ? PREGNANCY_WEEKS : pregnancyWeeksIn(LANGUAGE);
  return guides.find((guide) => weeks >= guide.fromWeek && weeks <= guide.toWeek);
}

/** Sections the published guide must match, in this language, to count as reviewed. */
export function localizedGuideSections(): EducationContent["sections"] {
  return LANGUAGE === "fr" ? pregnancyGuideSections() : pregnancyGuideTranslation(LANGUAGE).sections;
}
