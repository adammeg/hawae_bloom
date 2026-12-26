import type { ContentLanguage, EducationContent } from "@/shared/types";

/**
 * Reading a sheet aloud with the phone's voices. No device has a Tunisian
 * voice: derja is read by an Arabic one, preferably from the Maghreb.
 */
export const VOICE_PREFERENCES: Record<ContentLanguage, string[]> = {
  fr: ["fr-FR", "fr"],
  en: ["en-GB", "en"],
  ar: ["ar-TN", "ar-SA", "ar"],
  aeb: ["ar-TN", "ar-MA", "ar-DZ", "ar"],
};

export function pickVoice<T extends { identifier: string; language: string }>(
  voices: readonly T[],
  language: ContentLanguage,
): T | undefined {
  for (const wanted of VOICE_PREFERENCES[language]) {
    const found = voices.find((voice) => {
      const code = voice.language.replace("_", "-").toLowerCase();
      return code === wanted.toLowerCase() || code.startsWith(`${wanted.toLowerCase()}-`);
    });
    if (found) return found;
  }
  return undefined;
}

/** The sheet as short passages (speech engines refuse very long texts). Warning signs are read too. */
export function spokenPassages(
  content: Pick<EducationContent, "title" | "summary" | "sections" | "warningSigns">,
  maxLength = 3000,
): string[] {
  const passages = [
    `${content.title}. ${content.summary}`,
    ...content.sections.map((section) => `${section.heading}. ${section.body}`),
    ...(content.warningSigns?.length ? [`${content.warningSigns.join(". ")}.`] : []),
  ];
  return passages.flatMap((passage) => {
    const parts: string[] = [];
    let rest = passage.trim();
    while (rest.length > maxLength) {
      const cut = rest.lastIndexOf(" ", maxLength);
      const at = cut > 0 ? cut : maxLength;
      parts.push(rest.slice(0, at));
      rest = rest.slice(at).trim();
    }
    return rest ? [...parts, rest] : parts;
  });
}
