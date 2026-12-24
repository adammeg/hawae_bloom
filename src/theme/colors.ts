import { Appearance, Platform } from "react-native";

const light = {
  teal: "#0A5C5C",
  tealDeep: "#073E42",
  tealSoft: "#DDF1EE",
  tealMist: "#EFF8F6",
  rose: "#D87992",
  /** Day of a period in the calendar: dark enough for the number written on it. */
  period: "#BC4F6E",
  /** Day of the previous or next month: quieter, still readable. */
  outsideDay: "#7E8E8C",
  roseDeep: "#A94866",
  roseSoft: "#F9E8ED",
  blush: "#F5DCE3",
  plum: "#56364D",
  gold: "#C7A65A",
  /** Text on gold, dark in both themes. */
  onGold: "#193B3B",
  cream: "#FBF8F3",
  paper: "#FFFFFF",
  ink: "#193B3B",
  inkSoft: "#557070",
  muted: "#566B6B",
  border: "#E5ECE9",
  danger: "#AE3A55",
  /** Background and border of safety boxes: text on them uses ink or danger. */
  dangerSoft: "#FFF1F4",
  dangerBorder: "#F0CED5",
  /** Background of "contact your team" boxes: text on them uses ink. */
  warningSoft: "#FBF5E7",
  /** Text and icon of a call button, white in both themes. */
  callRed: "#AE3A55",
  /** Rarity of the objects of the garden. */
  common: "#557070",
  rare: "#177272",
  epic: "#8A4E9A",
  legendary: "#7D5F17",
  shadow: "#153E3E",
};

const dark: typeof light = {
  teal: "#6FC7BF",
  tealDeep: "#0D292A",
  tealSoft: "#214948",
  tealMist: "#173536",
  rose: "#E58CA5",
  period: "#E58CA5",
  outsideDay: "#7F9794",
  roseDeep: "#F0A6BA",
  roseSoft: "#412D36",
  blush: "#4A3039",
  plum: "#E8D6E0",
  gold: "#D9B968",
  onGold: "#193B3B",
  cream: "#102526",
  paper: "#173536",
  ink: "#F3FAF8",
  inkSoft: "#BCD0CD",
  muted: "#8FA8A5",
  border: "#29494A",
  danger: "#FF8FA4",
  dangerSoft: "#4A2631",
  dangerBorder: "#7A3A4A",
  warningSoft: "#3B3320",
  callRed: "#AE3A55",
  common: "#A9C0BD",
  rare: "#6FC7BF",
  epic: "#D9AEE5",
  legendary: "#E0C27A",
  shadow: "#000000",
};

export type ThemeMode = "light" | "dark" | "system";
export const PREFERENCES_STORAGE_KEY = "hawae-patient-preferences-v1";

/**
 * Stylesheets are built once, when the modules load, so the saved theme must
 * be read synchronously here (before React runs). On mobile the preferences
 * live in SecureStore, which offers a synchronous read.
 */
function storedTheme(): ThemeMode | null {
  try {
    const raw =
      Platform.OS === "web"
        ? typeof window !== "undefined"
          ? window.localStorage.getItem(PREFERENCES_STORAGE_KEY)
          : null
        : // eslint-disable-next-line @typescript-eslint/no-require-imports
          (require("expo-secure-store") as typeof import("expo-secure-store")).getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as { theme?: unknown };
    return stored.theme === "light" || stored.theme === "dark" || stored.theme === "system" ? stored.theme : null;
  } catch {
    // Storage can be unavailable (private browsing, phone locked): fall back to the system theme.
    return null;
  }
}

function selectedColorScheme(): "light" | "dark" {
  const theme = storedTheme();
  if (theme === "light" || theme === "dark") return theme;
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

const activeScheme = selectedColorScheme();

export const colors = activeScheme === "dark" ? dark : light;

export const shadows = {
  card:
    Platform.OS === "web"
      ? { boxShadow: activeScheme === "dark" ? "0 8px 18px rgba(0,0,0,0.18)" : "0 8px 18px rgba(21,62,62,0.08)" }
      : {
          shadowColor: colors.shadow,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: activeScheme === "dark" ? 0.18 : 0.08,
          shadowRadius: 18,
          elevation: 3,
        },
};
