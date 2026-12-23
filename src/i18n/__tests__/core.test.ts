import { defineTexts, LANGUAGE, phoneLanguage, SELECTABLE_LANGUAGES } from "../core";

describe("interface language", () => {
  const all = ["fr", "ar", "en", "aeb"] as const;

  it("follows the phone when the language is offered", () => {
    expect(phoneLanguage([{ languageCode: "en", regionCode: "GB" }], all)).toBe("en");
    expect(phoneLanguage([{ languageCode: "ar", regionCode: "EG" }], all)).toBe("ar");
  });

  it("opens in derja for Arabic set to Tunisia, in Arabic when derja is not offered", () => {
    expect(phoneLanguage([{ languageCode: "ar", regionCode: "TN" }], all)).toBe("aeb");
    expect(phoneLanguage([{ languageCode: "ar", regionCode: "TN" }], ["fr", "ar"])).toBe("ar");
  });

  it("falls back to French", () => {
    expect(phoneLanguage([{ languageCode: "de", regionCode: "DE" }], all)).toBe("fr");
    expect(phoneLanguage([{ languageCode: "en" }], ["fr"])).toBe("fr");
    expect(phoneLanguage([], all)).toBe("fr");
  });

  it("only offers complete languages in production", () => {
    expect(SELECTABLE_LANGUAGES).toEqual(["fr", "aeb"]);
    expect(phoneLanguage([{ languageCode: "ar", regionCode: "TN" }], SELECTABLE_LANGUAGES)).toBe("aeb");
    // Arabic of another country: not offered, French rather than derja.
    expect(phoneLanguage([{ languageCode: "ar", regionCode: "EG" }], SELECTABLE_LANGUAGES)).toBe("fr");
  });

  it("fills placeholders", () => {
    const t = defineTexts({
      fr: { hello: "Bonjour {name}, {count} missions" },
      ar: { hello: "مرحبا {name}، {count} مهام" },
      en: { hello: "Hello {name}, {count} missions" },
      aeb: { hello: "عسلامة {name}، {count} مهمات" },
    });
    expect(LANGUAGE).toBe("fr");
    expect(t("hello", { name: "Salma", count: 3 })).toBe("Bonjour Salma, 3 missions");
  });
});
