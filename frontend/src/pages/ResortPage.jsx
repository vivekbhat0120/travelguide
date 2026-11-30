import { useState } from "react";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { RESORT_SECTIONS, getResort } from "../data/resort";
import { useAppSettings } from "../providers/AppSettingsProvider";
import { buildMapsUrl } from "../lib/format";
import { readStoredValue, writeStoredValue } from "../lib/storage";

const ITEM_KEYS = {
  "check-in": "checkIn",
  "room-service": "roomService",
  "nature-walk": "natureWalk",
  "travel-desk": "travelDesk",
};

function localizeItem(item, t) {
  const key = ITEM_KEYS[item.id] ?? item.id;
  return {
    ...item,
    title: t(`resort.item.${key}.title`, {}, item.title),
    description: t(`resort.item.${key}.desc`, {}, item.description),
    meta: item.meta.map((metaItem, index) =>
      t(`resort.item.${key}.meta${index + 1}`, {}, metaItem)
    ),
  };
}

export default function ResortPage({ slug }) {
  const { t } = useAppSettings();
  const rawResort = getResort(slug);
  const isDemoResort = slug === "sirsi-retreat";
  const resort = {
    ...rawResort,
    name: isDemoResort ? t("resort.name") : rawResort.name,
    tagline: isDemoResort ? t("resort.tagline") : rawResort.tagline,
    checkIn: isDemoResort ? t("resort.checkIn") : rawResort.checkIn,
    wifi: isDemoResort ? t("resort.wifi") : rawResort.wifi,
  };

  const sections = RESORT_SECTIONS.map((section) => ({
    ...section,
    label: t(`resort.tab.${section.id}`, {}, section.label),
    items: section.items.map((item) => localizeItem(item, t)),
  }));

  const [activeSection, setActiveSection] = useState(RESORT_SECTIONS[0].id);
  const [savedItems, setSavedItems] = useState(() => readStoredValue("saved-places", []));

  const section = sections.find((item) => item.id === activeSection) ?? sections[0];

  const toggleSaved = (itemId) => {
    const nextSaved = savedItems.includes(itemId)
      ? savedItems.filter((id) => id !== itemId)
      : [...savedItems, itemId];
    setSavedItems(nextSaved);
    writeStoredValue("saved-places", nextSaved);
  };

  return (
    <div className="page resort-page container">
      <section className="resort-hero">
        <div>
          <span className="resort-hero__eyebrow">{t("resort.eyebrow")}</span>
          <h1 className="resort-hero__title">{resort.name}</h1>
          <p className="resort-hero__description">{resort.tagline}</p>
          <div className="resort-hero__tags">
            <span className="badge badge--accent">{resort.checkIn}</span>
            <span className="badge">{resort.wifi}</span>
          </div>
          <div className="resort-hero__actions">
            <Button href="/planner" icon="calendar">
              {t("resort.planDay")}
            </Button>
            <Button
              variant="secondary"
              icon="mapPin"
              href={buildMapsUrl(resort.mapQuery)}
            >
              {t("resort.viewMap")}
            </Button>
          </div>
        </div>

        <div className="resort-hero__panel">
          <span className="resort-hero__panel-icon">
            <Icon name="compass" size={24} />
          </span>
          <h2 className="resort-hero__panel-title">{t("resort.panel.title")}</h2>
          <p className="resort-hero__panel-text">{t("resort.panel.text")}</p>
          <div className="resort-hero__tags">
            <span className="badge">{t("resort.panel.badge1")}</span>
            <span className="badge">{t("resort.panel.badge2")}</span>
          </div>
        </div>
      </section>

      <section className="resort-guide">
        <div className="resort-guide__header">
          <h2 className="resort-guide__title">{t("resort.glance")}</h2>
          <span className="resort-guide__count">
            {t("resort.count", { count: section.items.length })}
          </span>
        </div>

        <div className="tabs">
          <div
            className="tabs__list"
            role="tablist"
            aria-label={t("resort.eyebrow")}
          >
            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activeSection === item.id}
                className={`tabs__button${activeSection === item.id ? " tabs__button--active" : ""}`}
                onClick={() => setActiveSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="surface-grid" role="tabpanel">
          {section.items.map((item) => {
            const isSaved = savedItems.includes(item.id);
            return (
              <article className="info-card" key={item.id}>
                <div className="info-card__top">
                  <span className="info-card__icon">
                    <Icon name={item.icon} size={22} />
                  </span>
                  <button
                    type="button"
                    className="button button--ghost button--small"
                    aria-label={
                      isSaved
                        ? t("resort.unsave", { title: item.title })
                        : t("resort.save", { title: item.title })
                    }
                    aria-pressed={isSaved}
                    onClick={() => toggleSaved(item.id)}
                  >
                    <Icon name="bookmark" size={17} />
                  </button>
                </div>
                <h3 className="info-card__title">{item.title}</h3>
                <p className="info-card__description">{item.description}</p>
                <div className="info-card__meta">
                  {item.meta.map((metaItem) => (
                    <span className="info-card__meta-item" key={metaItem}>
                      <Icon name="check" size={14} /> {metaItem}
                    </span>
                  ))}
                </div>
                <div className="info-card__actions">
                  <Button
                    variant="quiet"
                    size="small"
                    icon="mapPin"
                    href={buildMapsUrl(`${item.title}, ${resort.location}`)}
                  >
                    {t("resort.directions")}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <aside className="contact-panel">
        <div>
          <h2 className="contact-panel__title">{t("resort.help.title")}</h2>
          <p className="contact-panel__text">{t("resort.help.text")}</p>
        </div>
        <div className="contact-panel__actions">
          <Button
            variant="secondary"
            size="small"
            icon="phone"
            href={`tel:${resort.phone.replace(/\s/g, "")}`}
          >
            {t("resort.call")}
          </Button>
          <Button variant="secondary" size="small" icon="mail" href={`mailto:${resort.email}`}>
            {t("resort.email")}
          </Button>
        </div>
      </aside>
    </div>
  );
}
