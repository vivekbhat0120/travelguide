import BrandMark from "./BrandMark";
import Button from "./Button";
import Dropdown from "./Dropdown";
import { LOCALES, LOCALE_LABELS } from "../i18n/dictionaries";
import { THEMES } from "../lib/themes";
import { goBack, Link, useRoute } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";

const NAV_LINKS = [
  { labelKey: "nav.home", to: "/" },
  { labelKey: "nav.preferences", to: "/preferences" },
];

const BACK_FALLBACKS = {
  "/scan": "/",
  "/options": "/scan",
  "/preferences": "/options",
  "/planner": "/options",
};

const LANGUAGE_OPTIONS = LOCALES.map((code) => ({
  value: code,
  label: LOCALE_LABELS[code],
  short: code.toUpperCase(),
}));

export default function AppHeader() {
  const route = useRoute();
  const pathname = route.split("?")[0].replace(/\/$/, "") || "/";
  const { locale, setLocale, theme, setTheme, t } = useAppSettings();

  const activeTheme = THEMES.find((item) => item.id === theme) ?? THEMES[0];
  const showBack = pathname in BACK_FALLBACKS || pathname.startsWith("/r/");
  const backFallback = BACK_FALLBACKS[pathname] ?? "/options";

  const themeOptions = THEMES.map((item) => ({
    value: item.id,
    label: t(item.labelKey),
    icon: item.icon,
    swatch: item.swatch,
    accent: item.accent,
  }));

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        {showBack && (
          <Button
            className="site-header__back"
            variant="ghost"
            size="small"
            icon="arrowLeft"
            aria-label={t("nav.back")}
            onClick={() => goBack(backFallback)}
          >
            <span className="site-header__back-label">{t("nav.back")}</span>
          </Button>
        )}

        <BrandMark />

        <nav className="site-header__nav" aria-label={t("nav.main")}>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              className={`site-header__link${pathname === link.to ? " site-header__link--active" : ""}`}
              to={link.to}
            >
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <div className="header-controls">
            <Dropdown
              className="header-controls__language"
              variant="language"
              label={t("language.label")}
              value={locale}
              options={LANGUAGE_OPTIONS}
              onChange={setLocale}
            />

            <Dropdown
              className="header-controls__theme"
              variant="theme"
              label={t("theme.label")}
              icon={activeTheme.icon}
              value={theme}
              options={themeOptions}
              onChange={setTheme}
            />
          </div>

          <Button href="/scan" variant="primary" size="small" icon="scan">
            <span className="site-header__scan-label">{t("nav.scan")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
