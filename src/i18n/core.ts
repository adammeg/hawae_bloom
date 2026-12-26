import { getLocales } from "expo-localization";
import { I18nManager, Platform } from "react-native";
import { PREFERENCES_STORAGE_KEY } from "@/src/theme/colors";

/**
 * Interface languages. The language is fixed when the app starts (like the
 * theme): changing it reopens the app, which right-to-left layout requires
 * on Android and iOS anyway. So `t()` works everywhere, including in data
 * files and outside React.
 *
 * - fr: French (reference language of the medical review)
 * - ar: Modern Standard Arabic
 * - en: English
 * - aeb: Tunisian Arabic (derja), in Arabic script
 */
export type Language = "fr" | "ar" | "en" | "aeb";

export const LANGUAGES: Record<Language, { name: string; nativeName: string; rtl: boolean; htmlLang: string }> = {
  fr: { name: "Français", nativeName: "Français", rtl: false, htmlLang: "fr" },
  ar: { name: "Arabe", nativeName: "العربية", rtl: true, htmlLang: "ar" },
  en: { name: "Anglais", nativeName: "English", rtl: false, htmlLang: "en" },
  aeb: { name: "Derja tunisienne", nativeName: "تونسي", rtl: true, htmlLang: "aeb" },
};

/**
 * Languages the patient may choose. A language is listed only once every
 * screen is translated: a half-translated interface (French text in a
 * right-to-left layout) is worse than none. French is always available.
 * Derja was opened by the medical lead on 23/12/2026.
 */
export const SELECTABLE_LANGUAGES: Language[] = ["fr", "aeb"];

/** In development every language can be previewed, to check translations in progress. */
export const AVAILABLE_LANGUAGES: Language[] = __DEV__ ? ["fr", "ar", "en", "aeb"] : SELECTABLE_LANGUAGES;

export function isLanguage(value: unknown): value is Language {
  return value === "fr" || value === "ar" || value === "en" || value === "aeb";
}

/** The phone's language when the app offers it, otherwise French. Arabic set for Tunisia opens in derja. */
export function phoneLanguage(
  locales: { languageCode?: string | null; regionCode?: string | null }[],
  selectable: readonly Language[] = AVAILABLE_LANGUAGES,
): Language {
  for (const locale of locales) {
    const code = locale.languageCode?.toLowerCase();
    const candidate: Language | null =
      code === "ar" ? (locale.regionCode?.toUpperCase() === "TN" ? "aeb" : "ar") : isLanguage(code) ? code : null;
    if (candidate && selectable.includes(candidate)) return candidate;
    // Derja not offered yet but Arabic is: fall back to Arabic.
    if (candidate === "aeb" && selectable.includes("ar")) return "ar";
  }
  return "fr";
}

export function storedLanguage(): Language | "system" | null {
  try {
    const raw =
      Platform.OS === "web"
        ? typeof window !== "undefined"
          ? window.localStorage.getItem(PREFERENCES_STORAGE_KEY)
          : null
        : // eslint-disable-next-line @typescript-eslint/no-require-imports
          (require("expo-secure-store") as typeof import("expo-secure-store")).getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as { language?: unknown };
    if (stored.language === "system") return "system";
    return isLanguage(stored.language) ? stored.language : null;
  } catch {
    return null;
  }
}

function startupLanguage(): Language {
  const stored = storedLanguage();
  if (stored && stored !== "system" && AVAILABLE_LANGUAGES.includes(stored)) return stored;
  try {
    return phoneLanguage(getLocales());
  } catch {
    return "fr";
  }
}

/** The language of this run of the app. */
export const LANGUAGE: Language = startupLanguage();
export const IS_RTL = LANGUAGES[LANGUAGE].rtl;

/** Applies the reading direction. Returns true when a native restart is needed to apply it. */
export function applyDirection(): boolean {
  if (Platform.OS === "web") {
    if (typeof document !== "undefined") {
      document.documentElement.dir = IS_RTL ? "rtl" : "ltr";
      document.documentElement.lang = LANGUAGES[LANGUAGE].htmlLang;
    }
    return false;
  }
  if (I18nManager.isRTL === IS_RTL) return false;
  I18nManager.allowRTL(IS_RTL);
  I18nManager.forceRTL(IS_RTL);
  return true;
}

// ---------------------------------------------------------------- Dictionaries

/** A namespace of texts: the same keys in every language (checked by TypeScript). */
export type Texts<K extends string> = Record<Language, Record<K, string>>;

/**
 * Declares a namespace. Write French first; TypeScript requires the same
 * keys in Arabic, English and derja. `{name}` placeholders are filled by `t`.
 */
export function defineTexts<const K extends string>(texts: Texts<K>) {
  return (key: K, params?: Record<string, string | number>): string => {
    const text = texts[LANGUAGE][key] ?? texts.fr[key];
    return params ? text.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match)) : text;
  };
}

/** Number formatting in the current language (Western digits, as is usual in Tunisia). */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(LANGUAGE === "aeb" || LANGUAGE === "ar" ? "ar-TN-u-nu-latn" : LANGUAGE, options).format(
    value,
  );
}

/** Locale for dates (Intl). */
export const DATE_LOCALE = LANGUAGE === "fr" ? "fr-FR" : LANGUAGE === "en" ? "en-GB" : "ar-TN-u-nu-latn";

/**
 * Directional icons (back/forward arrows, chevrons) are not mirrored by the
 * layout: give them this style so they point the right way in Arabic and derja.
 */
export const FLIP = IS_RTL ? { transform: [{ scaleX: -1 }] } : undefined;

const DIRECTIONAL_ICONS = new Set(["arrow-back", "arrow-forward", "chevron-back", "chevron-forward"]);
export const flipIfDirectional = (name: string) => (DIRECTIONAL_ICONS.has(name) ? FLIP : undefined);
