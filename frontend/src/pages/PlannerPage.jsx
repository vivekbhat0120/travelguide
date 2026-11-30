import { useEffect, useState } from "react";
import Button from "../components/Button";
import Field from "../components/Field";
import Icon from "../components/Icon";
import StepProgress from "../components/StepProgress";
import { DURATION_OPTIONS, normalizePreferences } from "../data/preferences";
import { useGeolocation } from "../hooks/useGeolocation";
import { navigate } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";
import { buildItinerary } from "../lib/itinerary";
import { displayStartLabel, formatDurationLabel } from "../lib/format";
import { readStoredValue, writeStoredValue } from "../lib/storage";

export default function PlannerPage() {
  const { t } = useAppSettings();
  const [preferences] = useState(() =>
    normalizePreferences(readStoredValue("preferences"))
  );
  const [duration, setDuration] = useState("full");
  const { point, status, error, requestLocation, setManualPoint } = useGeolocation();
  const [manualLabel, setManualLabel] = useState(point.label);

  useEffect(() => {
    setManualLabel(point.label);
  }, [point]);

  const createPlan = () => {
    const plan = buildItinerary({ preferences, duration, startPoint: point });
    writeStoredValue("plan", plan);
    writeStoredValue("preferences", preferences);
    navigate("/planner/results");
  };

  const errorText =
    error === "unavailable"
      ? t("planner.start.errorUnavailable")
      : error === "denied"
        ? t("planner.start.errorDenied")
        : "";

  const styleSummary = preferences.styles.length
    ? preferences.styles.map((id) => t(`style.label.${id}`)).join(" · ")
    : t("prefs.summary.none");

  return (
    <div className="page planner-page container">
      <div className="page__header">
        <span className="page__eyebrow">
          <Icon name="route" size={16} /> {t("planner.eyebrow")}
        </span>
        <h1 className="page__title">{t("planner.title")}</h1>
        <p className="page__intro">{t("planner.intro")}</p>
      </div>

      <StepProgress
        steps={[t("progress.scan"), t("progress.choose"), t("progress.continue")]}
        current={2}
      />

      <div className="two-column">
        <section className="planner-form">
          <div className="planner-form__section">
            <h2 className="planner-form__title">{t("planner.start.title")}</h2>
            <p className="planner-form__hint">{t("planner.start.hint")}</p>
            <div className="planner-form__location-row">
              <div className="planner-form__location-field">
                <Field label={t("planner.start.label")} htmlFor="start-point">
                  <input
                    id="start-point"
                    className="field__control"
                    type="text"
                    value={manualLabel}
                    placeholder={t("planner.start.placeholder")}
                    onChange={(event) => setManualLabel(event.target.value)}
                  />
                </Field>
              </div>
              <Button
                variant="secondary"
                size="small"
                icon="navigation"
                onClick={requestLocation}
                disabled={status === "loading"}
              >
                {status === "loading"
                  ? t("planner.start.locating")
                  : t("planner.start.use")}
              </Button>
              <Button
                variant="ghost"
                size="small"
                icon="check"
                onClick={() => setManualPoint(manualLabel)}
              >
                {t("planner.start.apply")}
              </Button>
            </div>
            {errorText && <div className="planner-form__status">{errorText}</div>}
          </div>

          <div className="planner-form__section">
            <h2 className="planner-form__title">{t("planner.duration.title")}</h2>
            <p className="planner-form__hint">{t("planner.duration.hint")}</p>
            <div className="segmented" role="group" aria-label={t("planner.duration.title")}>
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`segmented__option${duration === option.id ? " segmented__option--selected" : ""}`}
                  aria-pressed={duration === option.id}
                  onClick={() => setDuration(option.id)}
                >
                  {t(`duration.${option.id}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="planner-form__section">
            <Button
              variant="secondary"
              icon="sliders"
              onClick={() => navigate("/preferences")}
            >
              {t("planner.preferences")}
            </Button>
          </div>

          <div className="planner-form__actions">
            <Button icon="sparkles" onClick={createPlan} disabled={!preferences.styles.length}>
              {t("planner.create")}
            </Button>
            <span className="planner-form__status">{t("planner.editNote")}</span>
          </div>
        </section>

        <aside className="planner-side">
          <h2 className="planner-side__title summary-panel__title">
            {t("planner.glance")}
          </h2>
          <div className="planner-side__preview">
            <div className="planner-side__preview-row">
              <Icon className="planner-side__preview-icon" name="clock" size={17} />
              {formatDurationLabel(duration, t)}
            </div>
            <div className="planner-side__preview-row">
              <Icon className="planner-side__preview-icon" name="mapPin" size={17} />
              {displayStartLabel(point, t)}
            </div>
          </div>

          <div className="summary-panel__row">
            <span className="summary-panel__label">{t("prefs.summary.styles")}</span>
            <span className="summary-panel__value">{styleSummary}</span>
          </div>
          <div className="summary-panel__row">
            <span className="summary-panel__label">{t("prefs.summary.group")}</span>
            <span className="summary-panel__value">{t(`group.${preferences.group}`)}</span>
          </div>
          <div className="summary-panel__row">
            <span className="summary-panel__label">{t("prefs.summary.budget")}</span>
            <span className="summary-panel__value">{t(`budget.${preferences.budget}`)}</span>
          </div>
          <div className="summary-panel__row">
            <span className="summary-panel__label">{t("prefs.summary.pace")}</span>
            <span className="summary-panel__value">{t(`pace.label.${preferences.pace}`)}</span>
          </div>
          <div className="summary-panel__row">
            <span className="summary-panel__label">{t("prefs.summary.time")}</span>
            <span className="summary-panel__value">{t(`time.label.${preferences.timeOfDay}`)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
