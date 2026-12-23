import { introShownToday, markIntroShown } from "@/src/lib/intro";

const mockStore = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItem: (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockStore.set(key, value),
}));

describe("opening animation", () => {
  beforeEach(() => mockStore.clear());

  it("is shown once a day", async () => {
    const morning = new Date(2026, 11, 24, 8);
    expect(introShownToday(morning)).toBe(false);
    markIntroShown(morning);
    await Promise.resolve();
    expect(introShownToday(new Date(2026, 11, 24, 23, 50))).toBe(true);
    expect(introShownToday(new Date(2026, 11, 25, 0, 10))).toBe(false);
  });
});
