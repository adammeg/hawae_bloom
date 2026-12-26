import type { ContentLanguage, EducationContent } from "../../types";
import { EDUCATION_CONTENTS } from "../contents";

/**
 * Translations of the education contents. Each translated version is a
 * separate content in the review workflow (status `in_review`, author "AI-
 * assisted translation"): patients only see it on the server once a medical
 * reviewer has approved and published it; until then they see the published
 * French version.
 */
export type ContentTranslation = Pick<EducationContent, "title" | "summary" | "sections" | "warningSigns"> & {
  targetPopulation?: string;
};
export type TranslatedLanguage = Exclude<ContentLanguage, "fr">;

export const TRANSLATION_AUTHOR = "Traduction assistée par IA depuis la version française, à relire";

/** Builds the reviewable contents of one language from its translations. */
export function translatedContents(
  language: TranslatedLanguage,
  texts: Record<string, ContentTranslation>,
): EducationContent[] {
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
