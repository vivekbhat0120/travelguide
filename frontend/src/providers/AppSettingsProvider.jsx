import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  LOCALES,
  LOCALE_LABELS,
  getDictionary,
  translate,
} from "../i18n/dictionaries";
import { THEME_IDS, THEMES } from "../lib/themes";
import { readStoredValue, writeStoredValue } from "../lib/storage";

const AppSettingsContext = createContext(null);

function initialLocale() {
  const stored = readStoredValue("locale", "en");
  return LOCALES.includes(stored) ? stored : "en";
}

function initialTheme() {
  const stored = readStoredValue("theme");
  if (THEME_IDS.includes(stored)) return stored;

  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export function AppSettingsProvider({ children }) {
  const [locale, setLocale] = useState(initialLocale);
  const [theme, setTheme] = useState(initialTheme);

  const dictionary = useMemo(() => getDictionary(locale), [locale]);
  const t = useCallback(
    (key, variables, fallback) => translate(dictionary, key, variables, fallback),
    [dictionary]
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStoredValue("locale", locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStoredValue("theme", theme);

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      const activeTheme = THEMES.find((item) => item.id === theme) ?? THEMES[0];
      themeColor.setAttribute("content", activeTheme.meta);
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      localeLabel: LOCALE_LABELS[locale] ?? LOCALE_LABELS.en,
      theme,
      setTheme,
      themes: THEMES,
      dictionary,
      t,
    }),
    [locale, theme, dictionary, t]
  );

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);
  if (!context) {
    throw new Error("useAppSettings must be used inside AppSettingsProvider");
  }
  return context;
}
