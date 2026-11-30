import { Link } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";

const FOOTER_LINKS = [
  { labelKey: "footer.home", to: "/" },
  { labelKey: "footer.preferences", to: "/preferences" },
];

export default function AppFooter() {
  const { t } = useAppSettings();

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__text">
          {t("footer.rights", { year: new Date().getFullYear() })}
        </p>

        <nav className="site-footer__nav" aria-label={t("nav.main")}>
          {FOOTER_LINKS.map((link) => (
            <Link key={link.to} className="site-footer__link" to={link.to}>
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <a
          className="site-footer__link site-footer__powered"
          href="https://treccompany.com"
          target="_blank"
          rel="noreferrer"
        >
          {t("footer.powered")}
        </a>
      </div>
    </footer>
  );
}
