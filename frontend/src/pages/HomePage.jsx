import Button from "../components/Button";
import Icon from "../components/Icon";
import SectionHeading from "../components/SectionHeading";
import TravelScene from "../components/TravelScene";
import { PLACES, localizePlace } from "../data/places";
import { useAppSettings } from "../providers/AppSettingsProvider";

const VALUE_POINTS = [
  {
    icon: "shield",
    titleKey: "home.value.1.title",
    descriptionKey: "home.value.1.desc",
  },
  {
    icon: "mapPin",
    titleKey: "home.value.2.title",
    descriptionKey: "home.value.2.desc",
  },
  {
    icon: "route",
    titleKey: "home.value.3.title",
    descriptionKey: "home.value.3.desc",
  },
];

const STEPS = [
  {
    icon: "scan",
    titleKey: "home.step.1.title",
    descriptionKey: "home.step.1.desc",
  },
  {
    icon: "compass",
    titleKey: "home.step.2.title",
    descriptionKey: "home.step.2.desc",
  },
  {
    icon: "calendar",
    titleKey: "home.step.3.title",
    descriptionKey: "home.step.3.desc",
  },
];

const FEATURED_PLACE_KEYS = ["yana", "unchalli", "sirsi"];
const PLACE_ICONS = {
  yana: "mountain",
  unchalli: "mountain",
  sirsi: "temple",
};

export default function HomePage() {
  const { t } = useAppSettings();

  const nearbyPlaces = FEATURED_PLACE_KEYS.map((key) =>
    PLACES.find((place) => place.key === key)
  )
    .filter(Boolean)
    .map((place) => localizePlace(place, t));

  return (
    <>
      <section className="container hero-section">
        <div>
          <span className="hero-section__eyebrow">
            <Icon name="sparkles" size={15} /> {t("home.eyebrow")}
          </span>
          <h1 className="hero-section__title">{t("home.title")}</h1>
          <p className="hero-section__intro">{t("home.intro")}</p>
          <div className="hero-section__actions">
            <Button href="/scan" icon="scan">
              {t("home.scan")}
            </Button>
          </div>
          <p className="hero-section__note">
            <Icon name="shield" size={16} /> {t("home.note")}
          </p>
        </div>

        <div className="hero-visual">
          <div className="hero-visual__glow" aria-hidden="true" />
          <article className="hero-visual__card">
            <div className="hero-visual__scene">
              <TravelScene />
              <span className="hero-visual__badge">
                <Icon name="sparkles" size={13} />
                {t("home.preview.badge")}
              </span>
              <span className="hero-visual__scene-location">
                <Icon name="mapPin" size={14} />
                {t("home.preview.location")}
              </span>
            </div>

            <div className="hero-visual__body">
              <div className="hero-visual__heading">
                <p className="hero-visual__eyebrow">{t("home.preview.nearby")}</p>
                <h2 className="hero-visual__resort">{t("home.preview.name")}</h2>
              </div>

              <ul className="hero-visual__places">
                {nearbyPlaces.map((place) => (
                  <li className="hero-visual__place" key={place.id}>
                    <span className="hero-visual__place-icon">
                      <Icon name={PLACE_ICONS[place.key] ?? "mapPin"} size={18} />
                    </span>
                    <span className="hero-visual__place-copy">
                      <span className="hero-visual__place-name">{place.name}</span>
                      <span className="hero-visual__place-area">{place.area}</span>
                    </span>
                    <span className="hero-visual__place-time">{place.bestTime}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <div className="hero-visual__float">
            <span className="hero-visual__float-icon">
              <Icon name="check" size={16} />
            </span>
            {t("home.preview.float")}
          </div>
        </div>
      </section>

      <section className="container value-strip" aria-label={t("home.value.region")}>
        {VALUE_POINTS.map((point) => (
          <div className="value-strip__item" key={point.titleKey}>
            <Icon className="value-strip__icon" name={point.icon} size={20} />
            <div>
              <p className="value-strip__title">{t(point.titleKey)}</p>
              <p className="value-strip__description">{t(point.descriptionKey)}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="section container">
        <SectionHeading
          eyebrow={t("home.steps.eyebrow")}
          title={t("home.steps.title")}
          description={t("home.steps.description")}
        />
        <div className="steps-grid">
          {STEPS.map((step, index) => (
            <article className="step-card" key={step.titleKey}>
              <div className="step-card__top">
                <span className="step-card__icon">
                  <Icon name={step.icon} size={22} />
                </span>
                <span className="step-card__number">0{index + 1}</span>
              </div>
              <h3 className="step-card__title">{t(step.titleKey)}</h3>
              <p className="step-card__description">{t(step.descriptionKey)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container cta-band">
        <div className="cta-band__inner">
          <div>
            <h2 className="cta-band__title">{t("home.cta.title")}</h2>
            <p className="cta-band__description">{t("home.cta.description")}</p>
          </div>
          <Button href="/scan" icon="scan" className="button--light">
            {t("home.cta.button")}
          </Button>
        </div>
      </section>
    </>
  );
}
