import { EDUCATION_CONTENTS_BY_SLUG, MISSIONS, TRANSLATED_CONTENTS, translationOf } from "@/shared/catalog";
import { MISSION_TEXTS } from "@/src/i18n/texts/missions-data";
import { PREGNANCY_GUIDE_SLUG, PREGNANCY_WEEKS } from "@/shared/catalog/pregnancy-weeks";
import { pregnancyWeeksIn } from "@/shared/catalog/translations/pregnancy-weeks";

const LANGUAGES = ["en", "ar", "aeb"] as const;
const PRIORITY = [
  "pregnancy-warning-signs",
  "postpartum-warning-signs",
  "baby-blues-ppd",
  "postpartum-emotions",
  "emotional-wellbeing",
  "when-to-consult",
  PREGNANCY_GUIDE_SLUG,
];

describe("translated education contents", () => {
  it("cover the safety-critical sheets in every language", () => {
    for (const language of LANGUAGES) for (const slug of PRIORITY) expect(translationOf(slug, language)).toBeDefined();
  });

  it("keep the structure of the French source: same sections and as many warning signs", () => {
    for (const content of TRANSLATED_CONTENTS) {
      const source = EDUCATION_CONTENTS_BY_SLUG.get(content.slug)!;
      expect(content.sections).toHaveLength(source.sections.length);
      expect(content.warningSigns?.length ?? 0).toBe(source.warningSigns?.length ?? 0);
      for (const section of content.sections) {
        expect(section.heading.trim()).not.toBe("");
        expect(section.body.trim()).not.toBe("");
      }
    }
  });

  it("are always submitted for review, never published", () => {
    for (const content of TRANSLATED_CONTENTS) {
      expect(content.status).toBe("in_review");
      expect(content.reviewer).toBeUndefined();
      expect(content.language).not.toBe("fr");
    }
  });

  it("translate every range of the weekly pregnancy guide", () => {
    for (const language of LANGUAGES) {
      const weeks = pregnancyWeeksIn(language);
      expect(weeks).toHaveLength(PREGNANCY_WEEKS.length);
      weeks.forEach((week, index) => expect(week.development).not.toBe(PREGNANCY_WEEKS[index].development));
    }
  });
});

describe("translated missions", () => {
  it("cover every mission, with quizzes and prompts of the same shape", () => {
    for (const language of LANGUAGES) {
      for (const mission of MISSIONS) {
        const entry = MISSION_TEXTS[language][mission.slug];
        expect(entry).toBeDefined();
        const [title, objective, extra] = entry;
        expect(title.trim()).not.toBe("");
        expect(objective.trim()).not.toBe("");
        if (mission.completion.type === "self_report") expect(typeof extra).toBe("string");
        if (mission.completion.type === "quiz") {
          const quiz = extra as [string, string[]][];
          expect(quiz).toHaveLength(mission.completion.questions.length);
          quiz.forEach(([, choices], index) =>
            expect(choices).toHaveLength(
              (mission.completion as Extract<typeof mission.completion, { type: "quiz" }>).questions[index].choices
                .length,
            ),
          );
        }
      }
    }
  });
});

it("every sheet of the catalogue is translated in every language", () => {
  for (const language of LANGUAGES)
    for (const slug of EDUCATION_CONTENTS_BY_SLUG.keys()) expect(translationOf(slug, language)).toBeDefined();
});
