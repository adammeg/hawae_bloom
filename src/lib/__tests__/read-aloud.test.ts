import { pickVoice, spokenPassages } from "@/src/lib/read-aloud";

const voice = (language: string) => ({ identifier: language, language });

it("reads derja with a Maghreb Arabic voice when there is one, else any Arabic voice", () => {
  expect(pickVoice([voice("fr-FR"), voice("ar-SA"), voice("ar_TN")], "aeb")?.language).toBe("ar_TN");
  expect(pickVoice([voice("ar-SA")], "aeb")?.language).toBe("ar-SA");
  expect(pickVoice([voice("fr-FR")], "aeb")).toBeUndefined();
});

it("reads the whole sheet, warning signs included, in passages of limited length", () => {
  const content = {
    title: "Titre",
    summary: "Résumé",
    sections: [{ heading: "A", body: "mot ".repeat(40) }],
    warningSigns: ["Fièvre"],
  };
  const passages = spokenPassages(content, 50);
  expect(passages.every((passage) => passage.length <= 50)).toBe(true);
  expect(passages.join(" ")).toContain("Fièvre.");
  expect(passages.join(" ").match(/mot/g)).toHaveLength(40);
});
