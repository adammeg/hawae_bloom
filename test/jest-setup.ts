// Tests run in French (reference language), whatever the machine's locale.
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "fr", regionCode: "TN", languageTag: "fr-TN" }],
  getCalendars: () => [{ timeZone: "Africa/Tunis" }],
}));
