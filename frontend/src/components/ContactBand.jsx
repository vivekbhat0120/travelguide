import Icon from "./Icon";
import { useAppSettings } from "../providers/AppSettingsProvider";

const SOCIAL_LINKS = [
  { labelKey: "contact.website", href: "https://treccompany.com" },
  { labelKey: "contact.instagram", href: "https://www.instagram.com/treccompany1" },
  { labelKey: "contact.facebook", href: "https://www.facebook.com/share/1aUuLaEkt3/" },
  { labelKey: "contact.linkedin", href: "https://www.linkedin.com/company/travelcicada/" },
];

export default function ContactBand() {
  const { t } = useAppSettings();

  return (
    <section className="contact-band" aria-labelledby="contact-band-title">
      <div className="container">
        <div className="contact-band__panel">
          <div className="contact-band__intro">
            <span className="contact-band__eyebrow">
              <Icon name="sparkles" size={16} />
              {t("contact.eyebrow")}
            </span>
            <h2 id="contact-band-title" className="contact-band__title">
              {t("contact.title")}
            </h2>
            <p className="contact-band__subtitle">{t("contact.subtitle")}</p>

            <div className="contact-band__socials">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.href}
                  className="contact-band__link"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t(link.labelKey)}
                  <Icon name="external" size={14} />
                </a>
              ))}
            </div>
          </div>

          <div className="contact-band__contact">
            <a
              className="contact-band__contact-card"
              href="mailto:admin@treccompany.com"
            >
              <span className="contact-band__contact-icon">
                <Icon name="mail" size={20} />
              </span>
              <span className="contact-band__contact-copy">
                <span className="contact-band__contact-label">
                  {t("contact.emailLabel")}
                </span>
                <span className="contact-band__contact-value">
                  admin@treccompany.com
                </span>
              </span>
              <Icon
                name="arrowRight"
                size={18}
                className="contact-band__contact-arrow"
              />
            </a>

            <a
              className="contact-band__contact-card"
              href="https://wa.me/919448331531"
              target="_blank"
              rel="noreferrer"
            >
              <span className="contact-band__contact-icon">
                <Icon name="phone" size={20} />
              </span>
              <span className="contact-band__contact-copy">
                <span className="contact-band__contact-label">
                  {t("contact.whatsappLabel")}
                </span>
                <span className="contact-band__contact-value">
                  +91 94483 31531
                </span>
              </span>
              <Icon
                name="arrowRight"
                size={18}
                className="contact-band__contact-arrow"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
