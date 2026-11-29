"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  getDictionary,
  LOCALE_META,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import {
  LOCALE_COOKIE,
  THEME_COOKIE,
  parseTheme,
  readSavedThemeCookie,
  writePreferenceCookie,
  type Theme,
} from "@/lib/preferences";

interface PreferencesContextValue {
  locale: Locale;
  theme: Theme;
  isSystemTheme: boolean;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

interface PreferencesProviderProps {
  locale: Locale;
  theme: Theme;
  hasStoredTheme: boolean;
  children: React.ReactNode;
}

export function PreferencesProvider({
  locale,
  theme,
  hasStoredTheme,
  children,
}: PreferencesProviderProps) {
  const [currentLocale, setCurrentLocale] = useState<Locale>(locale);
  const [currentTheme, setCurrentTheme] = useState<Theme>(theme);
  const [isSystemTheme, setIsSystemTheme] = useState(!hasStoredTheme);
  const hasSyncedDomRef = useRef(false);

  // Keep React in step with the attribute the pre-paint script applied. The
  // initial render still uses the server value so hydration stays stable.
  useLayoutEffect(() => {
    document.documentElement.lang = LOCALE_META[currentLocale].htmlLang;

    if (!hasSyncedDomRef.current) {
      hasSyncedDomRef.current = true;
      const domTheme = parseTheme(document.documentElement.dataset.theme);
      document.documentElement.dataset.theme = domTheme;
      setIsSystemTheme(readSavedThemeCookie(document.cookie) === undefined);
      if (domTheme !== currentTheme) {
        setCurrentTheme(domTheme);
      }
      return;
    }

    document.documentElement.dataset.theme = currentTheme;
  }, [currentLocale, currentTheme]);

  // Until the visitor chooses a theme, follow the device in real time.
  useEffect(() => {
    if (!isSystemTheme) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncWithDevice = (event: MediaQueryListEvent) => {
      const next: Theme = event.matches ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setCurrentTheme(next);
    };

    media.addEventListener("change", syncWithDevice);
    return () => media.removeEventListener("change", syncWithDevice);
  }, [isSystemTheme]);

  const handleLocale = useCallback((next: Locale) => {
    setCurrentLocale(next);
    document.documentElement.lang = LOCALE_META[next].htmlLang;
    writePreferenceCookie(LOCALE_COOKIE, next);
  }, []);

  const handleTheme = useCallback((next: Theme) => {
    setIsSystemTheme(false);
    setCurrentTheme(next);
    document.documentElement.dataset.theme = next;
    writePreferenceCookie(THEME_COOKIE, next);
  }, []);

  const toggleTheme = useCallback(() => {
    handleTheme(currentTheme === "dark" ? "light" : "dark");
  }, [currentTheme, handleTheme]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      locale: currentLocale,
      theme: currentTheme,
      isSystemTheme,
      t: getDictionary(currentLocale),
      setLocale: handleLocale,
      setTheme: handleTheme,
      toggleTheme,
    }),
    [
      currentLocale,
      currentTheme,
      isSystemTheme,
      handleLocale,
      handleTheme,
      toggleTheme,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return context;
}
