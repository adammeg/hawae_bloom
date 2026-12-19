import { COLLECTIONS, GARDEN_OBJECTS } from "@/shared/catalog";
import { ZONES } from "@/shared/garden/engine";
import { COLLECTION_TEXTS, OBJECT_TEXTS, ZONE_TEXTS } from "../texts/catalog";

describe("catalogue translations", () => {
  it.each(["ar", "en", "aeb"] as const)("covers every object, collection and zone in %s", (language) => {
    for (const object of GARDEN_OBJECTS) {
      const entry = OBJECT_TEXTS[language][object.slug];
      expect(entry?.[0]).toBeTruthy();
      expect(entry?.[1]).toBeTruthy();
    }
    for (const collection of COLLECTIONS) expect(COLLECTION_TEXTS[language][collection.slug]?.[0]).toBeTruthy();
    for (const zone of ZONES) expect(ZONE_TEXTS[language][zone.id]).toBeTruthy();
  });
});
