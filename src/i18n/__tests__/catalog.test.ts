import { ALL_GARDEN_OBJECTS, COLLECTIONS } from "@/shared/catalog";
import { ZONES } from "@/shared/garden/engine";
import { COLLECTION_TEXTS, OBJECT_TEXTS, ZONE_TEXTS } from "../texts/catalog";

describe("catalogue translations", () => {
  it.each(["ar", "en", "aeb"] as const)("covers every object, collection and zone in %s", (language) => {
    // Retired objects too: gardens that own them still show their names.
    for (const object of ALL_GARDEN_OBJECTS) {
      const entry = OBJECT_TEXTS[language][object.slug];
      expect(entry?.[0]).toBeTruthy();
      expect(entry?.[1]).toBeTruthy();
    }
    for (const collection of COLLECTIONS) expect(COLLECTION_TEXTS[language][collection.slug]?.[0]).toBeTruthy();
    for (const zone of ZONES) expect(ZONE_TEXTS[language][zone.id]).toBeTruthy();
  });
});

describe("advice tip translations", () => {
  it.each(["ar", "en", "aeb"] as const)("covers every tip in %s", (language) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { CARE_TIPS_SOURCE } = require("@/src/data/care-content") as typeof import("@/src/data/care-content");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { TIP_TEXTS } = require("../texts/care-content") as typeof import("../texts/care-content");
    for (const tip of CARE_TIPS_SOURCE) expect(TIP_TEXTS[language][tip.id]?.every(Boolean)).toBe(true);
  });
});

describe("intimate-health article translations", () => {
  it.each(["ar", "en", "aeb"] as const)("covers every article in %s", (language) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ARTICLES_SOURCE } = require("@/src/data/sexual-health") as typeof import("@/src/data/sexual-health");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ARTICLE_TEXTS } = require("../texts/sexual-health") as typeof import("../texts/sexual-health");
    for (const article of ARTICLES_SOURCE) {
      const entry = ARTICLE_TEXTS[language][article.id];
      expect(entry?.title && entry.summary && entry.body).toBeTruthy();
      expect(entry?.keyPoints).toHaveLength(article.keyPoints.length);
    }
  });
});
