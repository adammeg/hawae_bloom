import { getLocales } from "expo-localization";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Appearance, DevSettings, I18nManager, Platform, useColorScheme } from "react-native";
import {
  defaultEmergencyCountry,
  EMERGENCY_NUMBERS,
  isEmergencyCountry,
  type EmergencyCountry,
  type EmergencyNumbers,
} from "@/src/data/emergency-numbers";
import { getLocalValue, setLocalValue } from "@/src/lib/local-storage";
import { clearWriteFailure, reportWriteFailure } from "@/src/lib/storage-status";
import { PREFERENCES_STORAGE_KEY, type ThemeMode } from "@/src/theme/colors";

export type { ThemeMode } from "@/src/theme/colors";

/**
 * The interface is only available in French for now. Arabic and English were
 * offered but only the tab labels were translated, and Arabic switched the
 * layout to right-to-left around French text. They will come back with a
 * complete, medically reviewed translation.
 */
export type AppLanguage = "fr";

const STRINGS = {
  home: "Accueil",
  followUp: "Suivi",
  journal: "Journal",
  appointments: "RDV",
  messages: "Messages",
  garden: "Jardin",
  sexology: "Intimité",
  settings: "Réglages",
} as const;

type TranslationKey = keyof typeof STRINGS;

export type ThemeChangeResult = "applied" | "next-launch";

type PreferencesContextValue = {
  language: AppLanguage;
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  isRTL: boolean;
  hydrated: boolean;
  /** Saves the theme. Colors are computed when the app starts: tells whether it was applied now or will be at next launch. */
  setTheme: (theme: ThemeMode) => Promise<ThemeChangeResult>;
  emergencyCountry: EmergencyCountry;
  emergency: EmergencyNumbers;
  setEmergencyCountry: (country: EmergencyCountry) => void;
  t: (key: TranslationKey) => string;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [emergencyCountry, setEmergencyCountry] = useState<EmergencyCountry>(() =>
    defaultEmergencyCountry(getLocales()[0]?.regionCode),
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    getLocalValue(PREFERENCES_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const stored = JSON.parse(raw) as { theme?: ThemeMode; emergencyCountry?: unknown };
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
      setLocalValue(PREFERENCES_STORAGE_KEY, JSON.stringify({ language: "fr", theme, emergencyCountry })).then(
        clearWriteFailure,
        reportWriteFailure,
      );
  }, [hydrated, theme, emergencyCountry]);

  useEffect(() => {
    // Undo the right-to-left layout that the former Arabic option could force.
    if (Platform.OS === "web") {
      if (typeof document !== "undefined") {
        document.documentElement.dir = "ltr";
        document.documentElement.lang = "fr";
      }
    } else if (I18nManager.isRTL) {
      I18nManager.allowRTL(false);
      I18nManager.forceRTL(false);
    }
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web") Appearance.setColorScheme(theme === "system" ? "unspecified" : theme);
  }, [theme]);

  const setTheme = useCallback(
    async (value: ThemeMode): Promise<ThemeChangeResult> => {
      if (value === theme) return "applied";
      setThemeState(value);
      await setLocalValue(PREFERENCES_STORAGE_KEY, JSON.stringify({ language: "fr", theme: value, emergencyCountry }));
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.location.reload();
        return "applied";
      }
      if (__DEV__) {
        DevSettings.reload();
        return "applied";
      }
      // DevSettings.reload() does nothing in release builds and the stylesheets
      // are built at launch: the new theme is applied at the next start.
      return "next-launch";
    },
    [theme, emergencyCountry],
  );

  const resolvedTheme = theme === "system" ? (systemScheme === "dark" ? "dark" : "light") : theme;
  const t = useCallback((key: TranslationKey) => STRINGS[key], []);
  const emergency = EMERGENCY_NUMBERS[emergencyCountry];
  const value = useMemo(
    () => ({
      language: "fr" as const,
      theme,
      resolvedTheme,
      isRTL: false,
      hydrated,
      setTheme,
      emergencyCountry,
      emergency,
      setEmergencyCountry,
      t,
    }),
    [theme, resolvedTheme, hydrated, setTheme, emergencyCountry, emergency, t],
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}
