import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Tunisian derja does not feminise the second person: "inzel", never "inzli"
 * (rule given by the medical lead, 23/12/2026). Standard Arabic does, so only
 * verbs that exist in derja alone are searched in the files shared by both.
 */
const DERJA_VERBS =
  "عيّط تنجّم خوذ شوف حطّ تاخذ تعيّط تفسخ عاود كلّم انزل نقّص تبعث خمّم تخمّم شاور انقز اجبد اقعد تشعّل نسيت كنت حسّيت".split(
    " ",
  );
const FEMININE = new RegExp(
  `(?<![\\u0621-\\u0652])و?(${DERJA_VERBS.join("|")})ي(ها|هم|ه|ش)?(?![\\u0621-\\u0652])`,
  "g",
);

function sources(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (name === "__tests__" || name === "node_modules") return [];
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("derja form of address", () => {
  it("never uses the feminine second person", () => {
    const found = ["src", "shared", "server/src"]
      .flatMap(sources)
      .flatMap((path) => (readFileSync(path, "utf8").match(FEMININE) ?? []).map((word) => `${path}: ${word}`));
    expect(found).toEqual([]);
  });
});

it("says « فصيلة الدم » for the blood group (medical lead, 24/12/2026)", () => {
  const found = ["src", "shared", "server/src"]
    .flatMap(sources)
    .filter((path) => readFileSync(path, "utf8").includes("زمرة"));
  expect(found).toEqual([]);
});

it("writes « معاك » without the feminine mark (standard Arabic says « معكِ »)", () => {
  const found = ["src", "shared", "server/src"]
    .flatMap(sources)
    .filter((path) => readFileSync(path, "utf8").includes("معاكِ"));
  expect(found).toEqual([]);
});
