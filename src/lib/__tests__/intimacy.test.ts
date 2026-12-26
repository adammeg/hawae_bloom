import { INTIMACY_ARTICLES } from "@/src/data/intimacy-articles";
import {
  INTIMACY_EXERCISES,
  INTIMACY_FLAGS,
  INTIMACY_TOPICS,
  TRUE_FALSE_CARDS,
  type Bilingual,
} from "@/src/data/intimacy-tools";
import { ARTICLES_SOURCE, SEXUAL_HEALTH_ARTICLES } from "@/src/data/sexual-health";
import { SELECTABLE_LANGUAGES } from "@/src/i18n/core";
import {
  articlesFor,
  consultationText,
  exerciseSeconds,
  exerciseStep,
  saveCheckIn,
  shuffled,
  toggle,
  worthTalkingAbout,
} from "@/src/lib/intimacy";
import { emptyJournals, parseJournals, serializeJournals } from "@/src/lib/journals";

const ARABIC = /[\u0621-\u064A]/;
const filled = (text: Bilingual) => {
  expect(text.fr.trim()).not.toBe("");
  expect(text.fr).not.toMatch(ARABIC);
  expect(text.aeb).toMatch(ARABIC);
};

describe("contents of the intimate-health tools", () => {
  it("are written in every language offered to patients", () => {
    // Opening another language needs these texts translated first.
    expect(SELECTABLE_LANGUAGES).toEqual(["fr", "aeb"]);
    for (const { fr, aeb } of INTIMACY_ARTICLES) {
      for (const key of ["title", "summary", "body"] as const) filled({ fr: fr[key], aeb: aeb[key] });
      expect(aeb.keyPoints).toHaveLength(fr.keyPoints.length);
      expect(aeb.body.split("\n\n")).toHaveLength(fr.body.split("\n\n").length);
    }
    for (const topic of INTIMACY_TOPICS) [topic.label, ...Object.values(topic.questions)].forEach(filled);
    for (const flag of INTIMACY_FLAGS) [flag.label, flag.advice].forEach(filled);
    for (const card of TRUE_FALSE_CARDS) [card.statement, card.why].forEach(filled);
    for (const exercise of INTIMACY_EXERCISES) [exercise.title, exercise.text].forEach(filled);
  });

  it("have unique ids and only point to articles that exist", () => {
    const articles = SEXUAL_HEALTH_ARTICLES.map((article) => article.id);
    expect(new Set(articles).size).toBe(ARTICLES_SOURCE.length + INTIMACY_ARTICLES.length);
    const linked = [...INTIMACY_TOPICS.flatMap((topic) => topic.articles), ...TRUE_FALSE_CARDS.map((c) => c.article)];
    for (const id of linked) expect(articles).toContain(id);
    const questions = INTIMACY_TOPICS.flatMap((topic) => Object.keys(topic.questions));
    expect(new Set(questions).size).toBe(questions.length);
  });

  it("start each true/false explanation with its answer", () => {
    for (const card of TRUE_FALSE_CARDS) {
      expect(card.why.fr.startsWith(card.answer ? "Vrai" : "Faux")).toBe(true);
      expect(card.why.aeb.startsWith(card.answer ? "صحيح" : "غالط")).toBe(true);
    }
  });

  it("warn before every strengthening exercise", () => {
    for (const exercise of INTIMACY_EXERCISES)
      if (exercise.phases.some((phase) => phase.kind === "squeeze")) expect(exercise.caution).toBeDefined();
  });
});

describe("check-in", () => {
  it("mixes the articles of the chosen subjects, without repeats", () => {
    expect(articlesFor([])).toEqual([]);
    expect(articlesFor(["impossible", "pain"])).toEqual(["pain", "vaginismus", "hymen", "vulvodynia", "first-time"]);
  });

  it("suggests talking about it when it lasts or weighs", () => {
    expect(worthTalkingAbout({ weight: 2, since: "days" })).toBe(false);
    expect(worthTalkingAbout({ weight: 4, since: "days" })).toBe(true);
    expect(worthTalkingAbout({ since: "months" })).toBe(true);
    expect(worthTalkingAbout({})).toBe(false);
  });

  it("keeps one entry per day", () => {
    const entry = { id: "2027-01-05", date: "2027-01-05", topics: ["pain"] };
    const once = saveCheckIn(emptyJournals().intimacy, entry);
    const twice = saveCheckIn(once, { ...entry, topics: ["desire"] });
    expect(twice.checkIns).toEqual([{ ...entry, topics: ["desire"] }]);
  });
});

describe("consultation list", () => {
  const titles = { heading: "Titre", questions: "Questions", notes: "Notes" };
  it("contains only what she ticked or wrote", () => {
    expect(consultationText({ questions: [], notes: "  " }, titles)).toBeNull();
    expect(consultationText({ questions: ["pain-cause", "unknown"], notes: " depuis juin " }, titles)).toBe(
      "Titre\n\nQuestions\n• D’où peut venir ma douleur\u00A0?\n\nNotes\ndepuis juin",
    );
  });
});

describe("guided exercises", () => {
  const exercise = {
    repeats: 2,
    phases: [
      { kind: "squeeze" as const, seconds: 2 },
      { kind: "release" as const, seconds: 4 },
    ],
  };
  it("follows the clock through the phases", () => {
    expect(exerciseSeconds(exercise)).toBe(12);
    expect(exerciseStep(exercise, 0)).toMatchObject({ phase: { kind: "squeeze" }, repeat: 1, left: 2 });
    expect(exerciseStep(exercise, 2)).toMatchObject({ phase: { kind: "release" }, repeat: 1, left: 4 });
    expect(exerciseStep(exercise, 6.5)).toMatchObject({ phase: { kind: "squeeze" }, repeat: 2, left: 2 });
    expect(exerciseStep(exercise, 12)).toBeNull();
  });
});

describe("private storage", () => {
  it("opens the journals saved before these tools existed", () => {
    const { intimacy: _intimacy, ...old } = emptyJournals();
    const journals = parseJournals(JSON.stringify({ schemaVersion: 1, data: old }));
    expect(journals.intimacy).toMatchObject({ checkIns: [], questions: [], notes: "", favorites: [] });
    const saved = { ...journals, intimacy: { ...journals.intimacy, favorites: ["pain"], notes: "note" } };
    expect(parseJournals(serializeJournals(saved))).toEqual(saved);
  });
});

it("toggles and shuffles without changing the source", () => {
  expect(toggle(["a"], "b")).toEqual(["a", "b"]);
  expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  const source = [1, 2, 3, 4];
  expect([...shuffled(source, () => 0)].sort()).toEqual([1, 2, 3, 4]);
  expect(source).toEqual([1, 2, 3, 4]);
});
