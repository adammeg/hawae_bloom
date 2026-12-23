import { reloadAppAsync } from "expo";
import { getLocales } from "expo-localization";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Appearance, Platform, useColorScheme } from "react-native";
import {
  defaultEmergencyCountry,
  EMERGENCY_NUMBERS,
  isEmergencyCountry,
  type EmergencyCountry,
  type EmergencyNumbers,
} from "@/src/data/emergency-numbers";
import { getLocalValue, removeLocalValue, setLocalValue } from "@/src/lib/local-storage";
import { clearWriteFailure, reportWriteFailure } from "@/src/lib/storage-status";
import { applyDirection, LANGUAGE, IS_RTL, storedLanguage, type Language } from "@/src/i18n/core";
import { PREFERENCES_STORAGE_KEY, type ThemeMode } from "@/src/theme/colors";

export type { ThemeMode } from "@/src/theme/colors";

export type { Language as AppLanguage } from "@/src/i18n/core";

export type ThemeChangeResult = "applied" | "next-launch";

type PreferencesContextValue = {
  /** Language of this run of the app (see src/i18n/core.ts). */
  language: Language;
  /** "system" follows the phone's language. */
  languageChoice: Language | "system";
  /** Saves the language. Applied by reopening the app (right-to-left needs it). */
  setLanguage: (language: Language | "system") => Promise<ThemeChangeResult>;
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  isRTL: boolean;
  hydrated: boolean;
  /** Saves the theme. Colors are computed when the app starts: tells whether it was applied now or will be at next launch. */
  setTheme: (theme: ThemeMode) => Promise<ThemeChangeResult>;
  emergencyCountry: EmergencyCountry;
  emergency: EmergencyNumbers;
  setEmergencyCountry: (country: EmergencyCountry) => void;
  /** The mascot companion on the main screens (can be hidden for discretion). */
  mascotVisible: boolean;
  setMascotVisible: (visible: boolean) => void;
};

const DIRECTION_RESTART_KEY = "hawae-direction-restart-v1";

/** Restarts the JavaScript of the app, in release builds too. False when it could not. */
async function restartApp(): Promise<boolean> {
  try {
    await reloadAppAsync("language or theme change");
    return true;
  } catch {
    return false;
  }
}

/**
 * The phone only lays screens out from right to left after a restart: without
 * it, the first launch in derja would show Arabic text in a left-to-right
 * layout. One attempt only, so that a phone refusing the change never loops.
 */
async function restartForDirection(): Promise<void> {
  if (!applyDirection()) {
    if (Platform.OS !== "web") await removeLocalValue(DIRECTION_RESTART_KEY);
    return;
  }
  const direction = IS_RTL ? "rtl" : "ltr";
  if ((await getLocalValue(DIRECTION_RESTART_KEY)) === direction) return;
  await setLocalValue(DIRECTION_RESTART_KEY, direction);
  await restartApp();
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [emergencyCountry, setEmergencyCountry] = useState<EmergencyCountry>(() =>
    defaultEmergencyCountry(getLocales()[0]?.regionCode),
  );
  const [hydrated, setHydrated] = useState(false);
  const [mascotVisible, setMascotVisible] = useState(true);
  const [languageChoice, setLanguageChoice] = useState<Language | "system">(() => storedLanguage() ?? "system");

  useEffect(() => {
    getLocalValue(PREFERENCES_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const stored = JSON.parse(raw) as { theme?: ThemeMode; emergencyCountry?: unknown; mascotVisible?: unknown };
          if (stored.mascotVisible === false) setMascotVisible(false);
          if (stored.theme === "light" || stored.theme === "dark" || stored.theme === "system")
            setThemeState(stored.theme);
          if (isEmergencyCountry(stored.emergencyCountry)) setEmergencyCountry(stored.emergencyCountry);
        }
        // Persisting is only enabled after a successful read, so a failed read
        // cannot overwrite the saved preferences with defaults.
        setHydrated(true);
      })
      .catch((error: unknown) => {
        if (__DEV__) console.warn("[storage] preferences read failed", error);
      });
  }, []);

  useEffect(() => {
    if (hydrated)
      setLocalValue(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify({ language: languageChoice, theme, emergencyCountry, mascotVisible }),
      ).then(clearWriteFailure, reportWriteFailure);
  }, [hydrated, languageChoice, theme, emergencyCountry, mascotVisible]);

  useEffect(() => {
    // Reading direction of the startup language (right-to-left for Arabic and derja).
    void restartForDirection().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") Appearance.setColorScheme(theme === "system" ? "unspecified" : theme);
  }, [theme]);

  const setTheme = useCallback(
    async (value: ThemeMode): Promise<ThemeChangeResult> => {
      if (value === theme) return "applied";
      setThemeState(value);
      await setLocalValue(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify({ language: languageChoice, theme: value, emergencyCountry, mascotVisible }),
      );
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.location.reload();
        return "applied";
      }
      // Stylesheets are built at launch.
      return (await restartApp()) ? "applied" : "next-launch";
    },
    [theme, emergencyCountry, languageChoice, mascotVisible],
  );

  const setLanguage = useCallback(
    async (value: Language | "system"): Promise<ThemeChangeResult> => {
      if (value === languageChoice) return "applied";
      setLanguageChoice(value);
      await setLocalValue(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify({ language: value, theme, emergencyCountry, mascotVisible }),
      );
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.location.reload();
        return "applied";
      }
      return (await restartApp()) ? "applied" : "next-launch";
    },
    [languageChoice, theme, emergencyCountry, mascotVisible],
  );

  const resolvedTheme = theme === "system" ? (systemScheme === "dark" ? "dark" : "light") : theme;
  const emergency = EMERGENCY_NUMBERS[emergencyCountry];
  const value = useMemo(
    () => ({
      language: LANGUAGE,
      languageChoice,
      setLanguage,
      theme,
      resolvedTheme,
      isRTL: IS_RTL,
      hydrated,
      setTheme,
      mascotVisible,
      setMascotVisible,
      emergencyCountry,
      emergency,
      setEmergencyCountry,
    }),
    [languageChoice, setLanguage, theme, resolvedTheme, hydrated, setTheme, emergencyCountry, emergency, mascotVisible],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}
