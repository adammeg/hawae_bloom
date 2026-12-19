import type { ContentLanguage, EducationContent } from "../../types";
import { EDUCATION_CONTENTS } from "../index";

/**
 * Translations of the education contents. Each translated version is a
 * separate content in the review workflow (status `in_review`, author "AI-
 * assisted translation"): patients only see it once a medical reviewer has
 * approved and published it; until then they see the published French version.
 */
export type ContentTranslation = Pick<EducationContent, "title" | "summary" | "sections" | "warningSigns"> & {
  targetPopulation?: string;
};

export const TRANSLATION_AUTHOR = "Traduction assistée par IA depuis la version française, à relire";

const TRANSLATIONS: Partial<Record<Exclude<ContentLanguage, "fr">, Record<string, ContentTranslation>>> = {};

/** Registers the translations of one language (called by the language files). */
export function translatedContents(
  language: Exclude<ContentLanguage, "fr">,
  texts: Record<string, ContentTranslation>,
): EducationContent[] {
  TRANSLATIONS[language] = texts;
  return EDUCATION_CONTENTS.flatMap((source) => {
    const text = texts[source.slug];
    if (!text) return [];
    return [
      {
        ...source,
        ...text,
        targetPopulation: text.targetPopulation ?? source.targetPopulation,
        language,
        author: TRANSLATION_AUTHOR,
        status: "in_review" as const,
        reviewer: undefined,
        validatedAt: undefined,
      },
    ];
  });
}
