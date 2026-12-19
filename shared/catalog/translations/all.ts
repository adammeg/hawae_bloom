import type { ContentLanguage, EducationContent } from "../../types";
import { PREGNANCY_GUIDE_SLUG } from "../pregnancy-weeks";
import { AEB } from "./aeb";
import { AEB_EDUCATION } from "./aeb-education";
import { AR } from "./ar";
import { AR_EDUCATION } from "./ar-education";
import { EN } from "./en";
import { EN_EDUCATION } from "./en-education";
import { type ContentTranslation, translatedContents, type TranslatedLanguage } from "./index";
import { pregnancyGuideTranslation } from "./pregnancy-weeks";

const BY_LANGUAGE: Record<TranslatedLanguage, Record<string, ContentTranslation>> = {
  en: { ...EN, ...EN_EDUCATION, [PREGNANCY_GUIDE_SLUG]: pregnancyGuideTranslation("en") },
  ar: { ...AR, ...AR_EDUCATION, [PREGNANCY_GUIDE_SLUG]: pregnancyGuideTranslation("ar") },
  aeb: { ...AEB, ...AEB_EDUCATION, [PREGNANCY_GUIDE_SLUG]: pregnancyGuideTranslation("aeb") },
};

/** Every translated content, as reviewable versions (status in_review). */
export const TRANSLATED_CONTENTS: EducationContent[] = (Object.keys(BY_LANGUAGE) as TranslatedLanguage[]).flatMap(
  (language) => translatedContents(language, BY_LANGUAGE[language]),
);

/** The translation of a content in a language, if any (French returns undefined: use the source). */
export function translationOf(slug: string, language: ContentLanguage): ContentTranslation | undefined {
  return language === "fr" ? undefined : BY_LANGUAGE[language][slug];
}
