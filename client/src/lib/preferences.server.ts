import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  THEME_COOKIE,
  isTheme,
  parseLocale,
  parseTheme,
  type Theme,
} from "@/lib/preferences";
import type { Locale } from "@/lib/i18n";

export interface Preferences {
  locale: Locale;
  theme: Theme;
  hasStoredTheme: boolean;
}

/** Read preferences on the server so the first paint already matches the user. */
export async function readPreferences(): Promise<Preferences> {
  const cookieStore = await cookies();
  const storedTheme = cookieStore.get(THEME_COOKIE)?.value;
  const hasStoredTheme = isTheme(storedTheme);

  return {
    locale: parseLocale(cookieStore.get(LOCALE_COOKIE)?.value ?? DEFAULT_LOCALE),
    theme: parseTheme(storedTheme),
    hasStoredTheme,
  };
}
