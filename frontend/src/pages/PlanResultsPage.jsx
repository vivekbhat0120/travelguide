import { useState } from "react";
import Button from "../components/Button";
import Icon from "../components/Icon";
import { PLACES, getStyleLabel, localizePlace } from "../data/places";
import { navigate } from "../hooks/useRoute";
import { useAppSettings } from "../providers/AppSettingsProvider";
import {
  buildDirectionsUrl,
  displayStartLabel,
  formatDistance,
  formatDurationLabel,
  formatMinutes,
} from "../lib/format";
import { isPlanValid, recalculateItinerary } from "../lib/itinerary";
import { readStoredValue } from "../lib/storage";

function planToText(plan, t) {
  const lines = [
    `${t("results.duration")}: ${formatDurationLabel(plan.duration, t)}`,
    `${t("results.start")}: ${displayStartLabel(plan.startPoint, t)}`,
    "",
    ...plan.stops.map((stop, index) => {
      const localStop = localizePlace(stop, t);
      return `${index + 1}. ${localStop.name} (${localStop.area}) — ${formatMinutes(localStop.visitMinutes, t)}, ${formatDistance(localStop.distanceKm)}`;
    }),
    "",
    `${t("results.travel")}: ${formatMinutes(plan.totalTravelMinutes, t)} · ${t("results.distance")}: ${formatDistance(plan.totalDistanceKm)}`,
  ];
  return lines.join("\n");
}

export default function PlanResultsPage() {
  const { dictionary, t } = useAppSettings();
  const [plan, setPlan] = useState(() => {
    const stored = readStoredValue("plan");
    return isPlanValid(stored) ? stored : null;
  });
  const [copied, setCopied] = useState(false);

  if (!plan) {
    return (
      <div className="page not-found-page container">
        <span className="not-found-page__code">{t("results.empty.code")}</span>
        <h1 className="not-found-page__title">{t("results.empty.title")}</h1>
        <p className="not-found-page__description">{t("results.empty.desc")}</p>
        <Button href="/planner" icon="route">
          {t("results.empty.cta")}
        </Button>
      </div>
    );
  }

  const stops = plan.stops.map((stop) => localizePlace(stop, t));
  const usedIds = new Set(stops.map((stop) => stop.id));
  const suggestions = PLACES.filter((place) => !usedIds.has(place.id)).slice(0, 3);

  const removeStop = (stopId) => {
    setPlan((current) =>
      recalculateItinerary({
        ...current,
        stops: current.stops.filter((stop) => stop.id !== stopId),
      })
    );
  };

  const addSuggestion = (place) => {
    setPlan((current) => recalculateItinerary({ ...current, stops: [...current.stops, place] }));
  };

  const copyPlan = async () => {
    try {
      await navigator.clipboard.writeText(planToText(plan, t));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const downloadPlan = () => {
    const blob = new Blob([planToText(plan, t)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "travel-guide-day-plan.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page results-page container">
      <div className="page__header">
        <span className="page__eyebrow">
          <Icon name="checkCircle" size={16} /> {t("results.eyebrow")}
        </span>
        <h1 className="page__title">{t("results.title")}</h1>
        <p className="page__intro">{t("results.intro")}</p>
      </div>

      <div className="results-page__summary">
        <div className="stat-card">
          <div className="stat-card__value">{stops.length}</div>
          <div className="stat-card__label">{t("results.stops")}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{formatMinutes(plan.totalTravelMinutes, t)}</div>
          <div className="stat-card__label">{t("results.travel")}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__value">{formatDistance(plan.totalDistanceKm)}</div>
          <div className="stat-card__label">{t("results.distance")}</div>
        </div>
      </div>

      <div className="results-page__actions">
        <Button
          variant="secondary"
          icon="mapPin"
          href={buildDirectionsUrl(
            displayStartLabel(plan.startPoint, t),
            stops[0]?.mapQuery ?? displayStartLabel(plan.startPoint, t)
          )}
        >
          {t("results.directionsFirst")}
        </Button>
        <Button variant="secondary" icon="copy" onClick={copyPlan}>
          {copied ? t("results.copied") : t("results.copy")}
        </Button>
        <Button variant="ghost" icon="download" onClick={downloadPlan}>
          {t("results.download")}
        </Button>
        <Button variant="ghost" icon="refresh" onClick={() => navigate("/planner")}>
          {t("results.startOver")}
        </Button>
      </div>

      <div className="results-page__layout">
        <section className="timeline" aria-label={t("results.stops")}>
          {stops.map((stop, index) => (
            <div className="timeline__item" key={stop.id}>
              <div className="timeline__marker" aria-hidden="true">
                <span className="timeline__number">{index + 1}</span>
                {index < stops.length - 1 && <span className="timeline__line" />}
              </div>

              <div className="timeline__body">
                <article className="timeline__card">
                  <div className="timeline__top">
                    <h2 className="timeline__title">{stop.name}</h2>
                    <span className="badge badge--accent">
                      {getStyleLabel(stop.styles[0], dictionary)}
                    </span>
                  </div>
                  <p className="timeline__description">{stop.description}</p>
                  <div className="timeline__meta">
                    <span className="timeline__meta-item">
                      <Icon name="clock" size={15} /> {formatMinutes(stop.visitMinutes, t)}
                    </span>
                    <span className="timeline__meta-item">
                      <Icon name="route" size={15} /> {formatMinutes(stop.travelMinutes, t)}{" "}
                      {t("results.travelSuffix")}
                    </span>
                    <span className="timeline__meta-item">
                      <Icon name="mapPin" size={15} /> {formatDistance(stop.distanceKm)}
                    </span>
                    <span className="timeline__meta-item">
                      <Icon name="sun" size={15} /> {stop.bestTime}
                    </span>
                  </div>
                  <div className="info-card__actions">
                    <Button
                      variant="quiet"
                      size="small"
                      icon="mapPin"
                      href={buildDirectionsUrl(displayStartLabel(plan.startPoint, t), stop.mapQuery)}
                    >
                      {t("results.directions")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      icon="close"
                      onClick={() => removeStop(stop.id)}
                    >
                      {t("results.remove")}
                    </Button>
                  </div>
                </article>

                {index < stops.length - 1 && (
                  <p className="timeline__leg">
                    <Icon name="arrowRight" size={14} />
                    {t("results.next", {
                      name: stops[index + 1].name,
                      time: formatMinutes(stops[index + 1].travelMinutes, t),
                    })}
                  </p>
                )}
              </div>
            </div>
          ))}
        </section>

        <aside className="results-page__aside">
          <h2 className="summary-panel__title">{t("results.details")}</h2>
          <div className="list-row">
            <span className="list-row__label">{t("results.duration")}</span>
            <span className="list-row__value">{formatDurationLabel(plan.duration, t)}</span>
          </div>
          <div className="list-row">
            <span className="list-row__label">{t("results.start")}</span>
            <span className="list-row__value">{displayStartLabel(plan.startPoint, t)}</span>
          </div>
          <div className="list-row">
            <span className="list-row__label">{t("results.visit")}</span>
            <span className="list-row__value">{formatMinutes(plan.totalVisitMinutes, t)}</span>
          </div>

          <h3 className="summary-panel__title" style={{ marginTop: "1rem" }}>
            {t("results.nearby")}
          </h3>
          {suggestions.map((place) => (
            <div className="list-row" key={place.id}>
              <span className="list-row__label">
                {localizePlace(place, t).name}
              </span>
              <Button
                variant="ghost"
                size="small"
                icon="arrowRight"
                onClick={() => addSuggestion(place)}
              >
                {t("results.add")}
              </Button>
            </div>
          ))}

          <Button
            variant="secondary"
            size="small"
            icon="sliders"
            href="/preferences"
            style={{ marginTop: "1rem" }}
          >
            {t("results.changePrefs")}
          </Button>
        </aside>
      </div>
    </div>
  );
}
