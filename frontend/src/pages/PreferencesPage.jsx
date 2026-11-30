import { useEffect, useId, useRef, useState } from "react";
import Button from "../components/Button";
import Icon from "../components/Icon";
import {
  BUDGET_OPTIONS,
  DEFAULT_PREFERENCES,
  GROUP_SIZES,
  PACE_OPTIONS,
  TIME_OPTIONS,
  TRAVEL_STYLES,
  normalizePreferences,
} from "../data/preferences";
import { useAppSettings } from "../providers/AppSettingsProvider";
import { navigate } from "../hooks/useRoute";
import { readStoredValue, writeStoredValue } from "../lib/storage";

function OptionCard({ icon, title, detail, selected, onClick }) {
  return (
    <button
      type="button"
      className={`option-card${selected ? " option-card--selected" : ""}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="option-card__icon">
        <Icon name={icon} size={20} />
      </span>
      <span className="option-card__copy">
        <span className="option-card__title">{title}</span>
        <span className="option-card__detail">{detail}</span>
      </span>
      <span className="option-card__check">
        <Icon name="check" size={14} />
      </span>
    </button>
  );
}

export default function PreferencesPage() {
  const { t } = useAppSettings();
  const [preferences, setPreferences] = useState(() =>
    normalizePreferences(readStoredValue("preferences"))
  );
  const [pendingAction, setPendingAction] = useState(null);
  const [saved, setSaved] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const cancelRef = useRef(null);
  const dialogId = useId();
  const tipsId = useId();

  const updatePreference = (key, value) => {
    setSaved(false);
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const toggleStyle = (styleId) => {
    setSaved(false);
    setPreferences((current) => ({
      ...current,
      styles: current.styles.includes(styleId)
        ? current.styles.filter((id) => id !== styleId)
        : [...current.styles, styleId],
    }));
  };

  useEffect(() => {
    if (!pendingAction) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setPendingAction(null);
    };
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [pendingAction]);

  const confirmAction = () => {
    if (pendingAction === "save") {
      writeStoredValue("preferences", preferences);
      setSaved(true);
      setPendingAction(null);

      if (window.history.length > 1) {
        window.history.back();
      } else {
        navigate("/");
      }
      return;
    } else if (pendingAction === "reset") {
      const defaults = {
        ...DEFAULT_PREFERENCES,
        styles: [...DEFAULT_PREFERENCES.styles],
      };
      setPreferences(defaults);
      writeStoredValue("preferences", defaults);
      setSaved(false);
    }
    setPendingAction(null);
  };

  const sections = [
    {
      id: "styles",
      number: "01",
      title: t("prefs.enjoy.title"),
      hint: t("prefs.enjoy.hint"),
      options: TRAVEL_STYLES,
      wide: true,
      isSelected: (id) => preferences.styles.includes(id),
      label: (option) => t(`style.${option.id}`),
      detail: (option) => t(`style.detail.${option.id}`),
      onSelect: toggleStyle,
    },
    {
      id: "group",
      number: "02",
      title: t("prefs.group.title"),
      hint: t("prefs.group.hint"),
      options: GROUP_SIZES,
      isSelected: (id) => preferences.group === id,
      label: (option) => t(`group.${option.id}`),
      detail: (option) => t(`group.detail.${option.id}`),
      onSelect: (id) => updatePreference("group", id),
    },
    {
      id: "budget",
      number: "03",
      title: t("prefs.budget.title"),
      hint: t("prefs.budget.hint"),
      options: BUDGET_OPTIONS,
      isSelected: (id) => preferences.budget === id,
      label: (option) => t(`budget.${option.id}`),
      detail: (option) => t(`budget.detail.${option.id}`),
      onSelect: (id) => updatePreference("budget", id),
    },
    {
      id: "pace",
      number: "04",
      title: t("prefs.pace.title"),
      hint: t("prefs.pace.hint"),
      options: PACE_OPTIONS,
      isSelected: (id) => preferences.pace === id,
      label: (option) => t(`pace.label.${option.id}`),
      detail: (option) => t(`pace.detail.${option.id}`),
      onSelect: (id) => updatePreference("pace", id),
    },
    {
      id: "time",
      number: "05",
      title: t("prefs.time.title"),
      hint: t("prefs.time.hint"),
      options: TIME_OPTIONS,
      isSelected: (id) => preferences.timeOfDay === id,
      label: (option) => t(`time.label.${option.id}`),
      detail: (option) => t(`time.detail.${option.id}`),
      onSelect: (id) => updatePreference("timeOfDay", id),
    },
  ];

  const styleSummary = preferences.styles.length
    ? preferences.styles.map((id) => t(`style.label.${id}`)).join(" · ")
    : t("prefs.summary.none");

  const summaryRows = [
    { icon: "sparkles", label: t("prefs.summary.styles"), value: styleSummary },
    { icon: "users", label: t("prefs.summary.group"), value: t(`group.${preferences.group}`) },
    { icon: "wallet", label: t("prefs.summary.budget"), value: t(`budget.${preferences.budget}`) },
    { icon: "compass", label: t("prefs.summary.pace"), value: t(`pace.label.${preferences.pace}`) },
    { icon: "clock", label: t("prefs.summary.time"), value: t(`time.label.${preferences.timeOfDay}`) },
  ];

  return (
    <div className="page preferences-page container">
      <div className="page__header">
        <span className="page__eyebrow">
          <Icon name="sliders" size={16} /> {t("prefs.eyebrow")}
        </span>
        <h1 className="page__title">{t("prefs.title")}</h1>
        <p className="page__intro">{t("prefs.intro")}</p>
      </div>

      <div className="notice preferences-page__notice">
        <Icon name="info" size={18} />
        <span>{t("prefs.notice")}</span>
      </div>

      {saved && (
        <div className="notice notice--success preferences-page__saved" role="status">
          <Icon name="checkCircle" size={18} />
          <span>{t("prefs.saved")}</span>
        </div>
      )}

      <div className="preferences-page__layout">
        <div className="preferences-page__main">
          {sections.map((section) => (
            <section className="preference-group" key={section.id}>
              <header className="preference-group__header">
                <span className="preference-group__number">{section.number}</span>
                <div>
                  <h2 className="preference-group__title">{section.title}</h2>
                  <p className="preference-group__hint">{section.hint}</p>
                </div>
              </header>
              <div
                className={`option-grid${section.wide ? " option-grid--wide" : ""}`}
              >
                {section.options.map((option) => (
                  <OptionCard
                    key={option.id}
                    icon={option.icon}
                    title={section.label(option)}
                    detail={section.detail(option)}
                    selected={section.isSelected(option.id)}
                    onClick={() => section.onSelect(option.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="preferences-summary" aria-label={t("prefs.summary.title")}>
          <div className="preferences-summary__card">
            <div className="preferences-summary__heading">
              <Icon name="checkCircle" size={20} />
              <div>
                <h2 className="preferences-summary__title">{t("prefs.summary.title")}</h2>
                <p className="preferences-summary__subtitle">{t("prefs.summary.subtitle")}</p>
              </div>
            </div>

            <dl className="preferences-summary__list">
              {summaryRows.map((row) => (
                <div className="preferences-summary__row" key={row.label}>
                  <dt>
                    <Icon name={row.icon} size={16} />
                    {row.label}
                  </dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <div className="preferences-page__bar">
        <div
          className={`preferences-bar__tips${tipsOpen ? " preferences-bar__tips--open" : ""}`}
        >
          <p className="preferences-bar__tips-title preferences-bar__tips-heading">
            {t("prefs.summary.tips.title")}
          </p>
          <button
            type="button"
            className="preferences-bar__tips-toggle"
            aria-expanded={tipsOpen}
            aria-controls={tipsId}
            onClick={() => setTipsOpen((open) => !open)}
          >
            <span className="preferences-bar__tips-title">{t("prefs.summary.tips.title")}</span>
            <Icon name="chevronDown" size={16} />
          </button>
          <ul id={tipsId} className="preferences-bar__tips-list">
            <li>{t("prefs.summary.tips.1")}</li>
            <li>{t("prefs.summary.tips.2")}</li>
            <li>{t("prefs.summary.tips.3")}</li>
          </ul>
        </div>

        <div className="preferences-bar__controls">
          <p className="preferences-bar__privacy">
            <Icon name="shield" size={15} /> {t("prefs.privacy")}
          </p>

          <div className="preferences-bar__actions">
            <Button icon="check" onClick={() => setPendingAction("save")}>
              {t("prefs.save")}
            </Button>
            <Button
              variant="ghost"
              icon="refresh"
              onClick={() => setPendingAction("reset")}
            >
              {t("prefs.reset")}
            </Button>
          </div>
        </div>
      </div>

      {pendingAction && (
        <div
          className="confirm-dialog"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingAction(null);
          }}
        >
          <div
            className="confirm-dialog__card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${dialogId}-title`}
            aria-describedby={`${dialogId}-message`}
          >
            <span className={`confirm-dialog__icon confirm-dialog__icon--${pendingAction}`}>
              <Icon name={pendingAction === "save" ? "checkCircle" : "warning"} size={24} />
            </span>
            <h2 id={`${dialogId}-title`} className="confirm-dialog__title">
              {t(`prefs.confirm.${pendingAction}.title`)}
            </h2>
            <p id={`${dialogId}-message`} className="confirm-dialog__message">
              {t(`prefs.confirm.${pendingAction}.message`)}
            </p>
            <div className="confirm-dialog__actions">
              <button
                ref={cancelRef}
                type="button"
                className="button button--ghost"
                onClick={() => setPendingAction(null)}
              >
                {t("prefs.confirm.cancel")}
              </button>
              <Button
                variant={pendingAction === "reset" ? "secondary" : "primary"}
                icon={pendingAction === "save" ? "check" : "refresh"}
                onClick={confirmAction}
              >
                {t(`prefs.confirm.${pendingAction}.action`)}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
