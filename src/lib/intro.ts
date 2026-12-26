import { Platform } from "react-native";
import { setLocalValue } from "@/src/lib/local-storage";
import { localDateKey } from "@/src/lib/reminders";

/**
 * The opening animation is a small daily hello: shown at the first launch of
 * the day only, so that she then reaches her day at once.
 */
const INTRO_KEY = "hawae-intro-shown-v1";

/** Read before the first image, so synchronously (as for the theme and the language). */
export function introShownToday(now = new Date()): boolean {
  try {
    const last =
      Platform.OS === "web"
        ? typeof window !== "undefined"
          ? window.localStorage.getItem(INTRO_KEY)
          : null
        : // eslint-disable-next-line @typescript-eslint/no-require-imports
          (require("expo-secure-store") as typeof import("expo-secure-store")).getItem(INTRO_KEY);
    return last === localDateKey(now);
  } catch {
    return false;
  }
}

export function markIntroShown(now = new Date()): void {
  setLocalValue(INTRO_KEY, localDateKey(now)).catch(() => undefined);
}
