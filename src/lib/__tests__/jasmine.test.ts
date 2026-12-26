import { CALM_EXERCISES } from "@/app/intimacy/jasmine/calm";
import { BOUQUET_BUDS, FEAR_CIRCLE, LADDER_ITEMS, PARTNER_SENTENCES, THOUGHT_CARDS } from "@/src/data/jasmine-path";
import { addMoment, addTry, bouquet, feelsEasier, ladder, setLevel } from "@/src/lib/jasmine";
import { emptyJournals, parseJournals, serializeJournals } from "@/src/lib/journals";

const empty = () => emptyJournals().intimacy.jasmine;
const ARABIC = /[\u0621-\u064A]/;

describe("Le chemin du jasmin: contents", () => {
  it("is written in French and in derja", () => {
    const texts = [
      ...FEAR_CIRCLE.flatMap((item) => [item.title, item.text]),
      ...THOUGHT_CARDS.flatMap((card) => [card.thought, ...card.replies.map((reply) => reply.text)]),
      ...LADDER_ITEMS.flatMap((item) => [item.label, item.tip]),
      ...PARTNER_SENTENCES.map((sentence) => sentence.text),
    ];
    for (const text of texts) {
      expect(text.fr).toBeTruthy();
      expect(text.fr).not.toMatch(ARABIC);
      expect(text.aeb).toMatch(ARABIC);
    }
  });

  it("offers one gentle reply per thought, not always in the same place", () => {
    for (const card of THOUGHT_CARDS)
      expect(card.replies.map((reply) => reply.kind).sort()).toEqual(["gentle", "harsh", "pressure"]);
    const places = THOUGHT_CARDS.map((card) => card.replies.findIndex((reply) => reply.kind === "gentle"));
    expect(new Set(places).size).toBe(3);
  });

  it("never asks for an insertion in the ladder", () => {
    for (const { label, tip } of LADDER_ITEMS)
      expect(`${label.fr} ${tip.fr}`).not.toMatch(/dilatateur|doigt|introdui|insér|tampon|pénétr/i);
  });

  it("only proposes breathing and releasing to calm the body", () => {
    expect(CALM_EXERCISES.map((exercise) => exercise.id)).toEqual(["breathe", "relax"]);
  });
});

describe("bouquet", () => {
  it("opens a bud a day and per step at most, and never closes one", () => {
    let path = addMoment(empty(), "2027-01-05", "calm");
    path = addMoment(path, "2027-01-05", "calm");
    expect(path.moments).toHaveLength(1);
    path = addMoment(path, "2027-01-05", "talk");
    path = addMoment(path, "2027-03-01", "calm");
    expect(path.moments).toHaveLength(3);
  });

  it("starts a new bouquet only with the next moment", () => {
    expect(bouquet(0)).toEqual({ open: 0, number: 1 });
    expect(bouquet(BOUQUET_BUDS)).toEqual({ open: BOUQUET_BUDS, number: 1 });
    expect(bouquet(BOUQUET_BUDS + 1)).toEqual({ open: 1, number: 2 });
  });
});

describe("ladder", () => {
  it("goes from easy to difficult and leaves out what she did not rate", () => {
    let path = setLevel(empty(), "mirror", 4);
    path = setLevel(path, "word", 1);
    path = setLevel(path, "drawing", 3);
    expect(ladder(path).map((item) => item.id)).toEqual(["word", "drawing", "mirror"]);
    expect(ladder(setLevel(path, "drawing", undefined)).map((item) => item.id)).toEqual(["word", "mirror"]);
  });

  it("speaks of an easier situation only after two calm tries in a row", () => {
    const entry = { date: "2027-01-05", item: "word", before: 4, after: 2 };
    const once = addTry(empty(), entry);
    expect(feelsEasier(once, "word")).toBe(false);
    expect(once.moments).toEqual([{ date: "2027-01-05", step: "ladder" }]);
    const twice = addTry(once, { ...entry, date: "2027-01-06" });
    expect(feelsEasier(twice, "word")).toBe(true);
    expect(feelsEasier(addTry(twice, { ...entry, after: 4 }), "word")).toBe(false);
  });
});

it("is kept with the private journals, and absent from older ones", () => {
  const journals = emptyJournals();
  const { jasmine: _jasmine, ...older } = journals.intimacy;
  const read = parseJournals(JSON.stringify({ schemaVersion: 1, data: { ...journals, intimacy: older } }));
  expect(read.intimacy.jasmine).toEqual(empty());
  const path = {
    ...addTry(setLevel(empty(), "word", 2), { date: "2027-01-05", item: "word", before: 3, after: 2 }),
    started: true,
  };
  const saved = { ...journals, intimacy: { ...journals.intimacy, jasmine: path } };
  expect(parseJournals(serializeJournals(saved)).intimacy.jasmine).toEqual(path);
});
