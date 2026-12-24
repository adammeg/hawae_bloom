import type * as Colors from "../colors";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

/** The palette is chosen when the module loads, from the phone's theme. */
function palette(theme: "light" | "dark"): typeof Colors.colors {
  jest.resetModules();
  jest.doMock("react-native", () => ({ Appearance: { getColorScheme: () => theme }, Platform: { OS: "ios" } }));
  jest.doMock("expo-secure-store", () => ({ getItem: () => null }));
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require("../colors") as typeof Colors).colors;
}

describe.each(["light", "dark"] as const)("%s theme", (theme) => {
  const c = palette(theme);
  it.each([
    ["text on a card", c.ink, c.paper],
    ["secondary text", c.inkSoft, c.paper],
    ["muted text on the page", c.muted, c.cream],
    ["link", c.teal, c.paper],
    ["accent", c.roseDeep, c.paper],
    ["danger", c.danger, c.dangerSoft],
    ["main button", c.paper, c.teal],
    ["day of a period", c.paper, c.period],
    ["day of ovulation", c.onGold, c.gold],
    ["common object", c.common, c.paper],
    ["rare object", c.rare, c.paper],
    ["epic object", c.epic, c.paper],
    ["legendary object", c.legendary, c.paper],
    ["rare reward", c.rare, c.warningSoft],
    ["legendary reward", c.legendary, c.warningSoft],
    ["common reward", c.common, c.warningSoft],
    ["epic reward", c.epic, c.warningSoft],
    // The call buttons keep a white background: a number to dial must be read at once.
    ["call button", c.callRed, "#FFFFFF"],
  ])("%s is readable", (_name, text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});
