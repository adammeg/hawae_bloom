import { ramadanSections, RAMADAN_TEXTS } from "@/shared/catalog/ramadan";
import { sameSheet } from "@/src/lib/sheet-review";

const bundled = { sections: ramadanSections("fr"), warningSigns: RAMADAN_TEXTS.fr.warningSigns };

it("recognises the published text even if the database changed the order of the keys", () => {
  const stored = { ...bundled, sections: bundled.sections.map(({ heading, body }) => ({ body, heading })) };
  expect(JSON.stringify(stored.sections)).not.toBe(JSON.stringify(bundled.sections));
  expect(sameSheet(stored, bundled)).toBe(true);
});

it("refuses a different word, a missing section or a missing warning sign", () => {
  const [first, ...others] = bundled.sections;
  expect(sameSheet({ ...bundled, sections: [{ ...first!, body: "Autre" }, ...others] }, bundled)).toBe(false);
  expect(sameSheet({ ...bundled, sections: others }, bundled)).toBe(false);
  expect(sameSheet({ ...bundled, warningSigns: bundled.warningSigns.slice(1) }, bundled)).toBe(false);
});
