import { isLocale, type Locale } from "@/lib/i18n";

export type Theme = "light" | "dark";

export const LOCALE_COOKIE = "tg-locale";
export const THEME_COOKIE = "tg-theme";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const DEFAULT_LOCALE: Locale = "en";
export const DEFAULT_THEME: Theme = "light";

export function parseLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function isTheme(value: string | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export function parseTheme(value: string | undefined): Theme {
  return isTheme(value) ? value : DEFAULT_THEME;
}

export function readSavedThemeCookie(cookieString: string): Theme | undefined {
  const match = cookieString.match(new RegExp(`(?:^|; )${THEME_COOKIE}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : undefined;
  return isTheme(value) ? value : undefined;
}

/**
 * Runs before the first paint. If the visitor has not chosen a theme yet,
 * follow their device preference; an explicit cookie always wins.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/);var saved=m?decodeURIComponent(m[1]):"";if(saved!=="light"&&saved!=="dark"){saved=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",saved)}catch(e){}})();`;

/** Persist preferences for the server so the next hard load renders correctly. */
export function writePreferenceCookie(name: string, value: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}
