"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Crosshair,
  ListChecks,
  MapPinned,
  Minus,
  Plus,
  RotateCcw,
  Route,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { usePreferences } from "@/components/PreferencesProvider";
import { buildItinerary } from "@/features/planner/itinerary";
import { PreferenceModal } from "@/features/planner/PreferenceModal";
import { ScanSummary } from "@/features/options/ScanSummary";
import { LOCALE_META, interpolate } from "@/lib/i18n";
import {
  loadLocationRecord,
  requestPreciseLocation,
  type LocationRecord,
  type LocationStatus,
  type UserLocation,
} from "@/services/location";
import { clearTripPlan, loadTripPlan, saveTripPlan } from "@/services/tripPlan";
import { loadTravelPreferences } from "@/services/travelPreferences";
import type { InterestId } from "@/types/preferences";
import {
  DURATION_UNITS,
  type DurationUnit,
  type TripPlanInput,
} from "@/types/planner";

function detectedStart(location: UserLocation, label: string): string {
  return `${label} · ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
}

function clampDuration(value: number, unit: DurationUnit): number {
  const max = unit === "hour" ? 24 : 14;
  return Math.min(max, Math.max(1, Math.round(value)));
}

function FormSection({
  number,
  title,
  hint,
  children,
}: {
  number: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="form-section">
      <div className="form-section-head">
        <span className="form-step-number">{number}</span>
        <div>
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          {hint && <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{hint}</p>}
        </div>
      </div>
      <div className="form-section-body">{children}</div>
    </section>
  );
}

export function PlannerExperience() {
  const router = useRouter();
  const { t, locale } = usePreferences();
  const copy = t.planner;

  const [location, setLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [startPoint, setStartPoint] = useState("");
  const [durationUnit, setDurationUnit] = useState<DurationUnit>("day");
  const [durationValue, setDurationValue] = useState(2);
  const [interests, setInterests] = useState<InterestId[]>([]);
  const [placesText, setPlacesText] = useState("");
  const [planInputs, setPlanInputs] = useState<TripPlanInput | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [building, setBuilding] = useState(false);

  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  useEffect(() => {
    const record = loadLocationRecord();
    const storedPlan = loadTripPlan();
    const preferences = loadTravelPreferences();

    if (record) {
      setLocation(record.location);
      setLocationStatus(record.status);
    }

    if (storedPlan) {
      setStartPoint(storedPlan.startPoint);
      setDurationUnit(storedPlan.duration.unit);
      setDurationValue(storedPlan.duration.value);
      setInterests(storedPlan.interests);
      setPlacesText(storedPlan.places.join("\n"));
      setPlanInputs(storedPlan);
      setSavedAt(storedPlan.updatedAt);
      setLocation(storedPlan.location ?? record?.location ?? null);
      return;
    }

    if (preferences && preferences.interests.length > 0) {
      setInterests(preferences.interests);
    }

    if (record?.location) {
      setStartPoint(detectedStart(record.location, copy.startDetected));
      return;
    }

    setLocationStatus("requesting");
    void requestPreciseLocation().then((result) => {
      setLocation(result.location);
      setLocationStatus(result.status);
      if (result.location) {
        setStartPoint(detectedStart(result.location, copy.startDetected));
      }
    });
  }, []);

  const generated = useMemo(() => {
    if (!planInputs) return null;
    return buildItinerary({
      location: planInputs.location,
      duration: planInputs.duration,
      interests: planInputs.interests,
      places: planInputs.places,
      copy,
    });
  }, [planInputs, copy]);

  const locationLabel = (() => {
    switch (locationStatus) {
      case "requesting":
        return t.location.requesting;
      case "ready":
        return interpolate(t.location.ready, {
          accuracy: location ? String(Math.round(location.accuracy)) : "—",
        });
      case "denied":
        return t.location.denied;
      case "unavailable":
        return t.location.unavailable;
      case "error":
        return t.location.error;
      default:
        return t.location.privacy;
    }
  })();

  function applyLocationResult(result: LocationRecord) {
    setLocation(result.location);
    setLocationStatus(result.status);
    if (result.location) {
      const next = detectedStart(result.location, copy.startDetected);
      setStartPoint((current) =>
        !current || current.includes(copy.startDetected) ? next : current,
      );
    }
  }

  async function retryLocation() {
    setLocationStatus("requesting");
    const result = await requestPreciseLocation({ force: true });
    applyLocationResult(result);
  }

  function changeDurationUnit(unit: DurationUnit) {
    setDurationUnit(unit);
    setDurationValue((current) => clampDuration(current, unit));
  }

  function handleBuild(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedStart = startPoint.trim();
    if (!trimmedStart) return;

    setBuilding(true);
    const input: TripPlanInput = {
      startPoint: trimmedStart,
      duration: {
        value: clampDuration(durationValue, durationUnit),
        unit: durationUnit,
      },
      interests,
      places: placesText
        .split("\n")
        .map((place) => place.trim())
        .filter(Boolean),
      location,
      updatedAt: new Date().toISOString(),
    };

    saveTripPlan(input);
    setPlanInputs(input);
    setSavedAt(input.updatedAt);
    setBuilding(false);
    router.push("/planner/results");
  }

  function handleReset() {
    clearTripPlan();
    setPlanInputs(null);
    setSavedAt(null);
    setStartPoint(location ? detectedStart(location, copy.startDetected) : "");
    setDurationUnit("day");
    setDurationValue(2);
    setPlacesText("");
  }

  const durationTitle =
    durationUnit === "day" ? copy.durationTitle : copy.hoursTitle;
  const durationHint =
    durationUnit === "day" ? copy.durationHint : copy.hoursHint;
  const maxDuration = durationUnit === "hour" ? 24 : 14;

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/options" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.backToOptions}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.title}
          </h1>
          <p className="section-copy mt-3">{copy.description}</p>
        </div>
        <FlowSteps
          current={3}
          labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
        <section className="glass-card overflow-hidden">
          <div className="border-b p-6 sm:p-8" style={{ borderColor: "var(--border)" }}>
            <span className="icon-tile !h-14 !w-14 tone-violet">
              <Route className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
              {copy.formTitle}
            </h2>
            <p className="section-copy mt-2 text-sm">{copy.formDescription}</p>

            <div
              className="location-card mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              role="status"
            >
              <div className="flex items-start gap-3">
                <span className="location-card-icon">
                  {locationStatus === "requesting" ? (
                    <Crosshair className="h-5 w-5 animate-soft-pulse" aria-hidden="true" />
                  ) : locationStatus === "ready" ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
                    {t.location.eyebrow}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[var(--text)]">
                    {locationLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={retryLocation}
                className="btn btn-secondary shrink-0 px-4 py-2 text-xs"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                {t.location.retry}
              </button>
            </div>
          </div>

          <form onSubmit={handleBuild} className="p-6 sm:p-8">
            <FormSection number={1} title={copy.startTitle} hint={copy.startHint}>
              <div className="field-shell">
                <MapPinned className="field-icon" aria-hidden="true" />
                <label htmlFor="trip-start" className="sr-only">
                  {copy.startLabel}
                </label>
                <input
                  id="trip-start"
                  type="text"
                  value={startPoint}
                  onChange={(event) => setStartPoint(event.target.value)}
                  placeholder={copy.startPlaceholder}
                  className="field-control"
                  autoComplete="address-level2"
                />
              </div>
              <button
                type="button"
                onClick={retryLocation}
                className="btn btn-soft mt-3 px-4 py-2 text-xs"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.startUseLocation}
              </button>
            </FormSection>

            <FormSection number={2} title={copy.durationModeTitle} hint={durationHint}>
              <div
                className="segmented-control"
                role="radiogroup"
                aria-label={copy.durationModeTitle}
              >
                {DURATION_UNITS.map((unit) => {
                  const selected = durationUnit === unit;
                  const Icon = unit === "day" ? CalendarDays : Clock;
                  return (
                    <button
                      key={unit}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      data-selected={selected}
                      onClick={() => changeDurationUnit(unit)}
                      className="segmented-option"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {copy.durationModes[unit]}
                    </button>
                  );
                })}
              </div>

              <div className="duration-row">
                <div className="stepper">
                  <button
                    type="button"
                    aria-label={copy.decreaseDuration}
                    onClick={() =>
                      setDurationValue((value) => clampDuration(value - 1, durationUnit))
                    }
                    disabled={durationValue <= 1}
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <label htmlFor="trip-duration" className="sr-only">
                    {durationTitle}
                  </label>
                  <input
                    id="trip-duration"
                    type="number"
                    min={1}
                    max={maxDuration}
                    step={1}
                    value={durationValue}
                    onChange={(event) => {
                      const parsed = event.target.valueAsNumber;
                      setDurationValue(
                        Number.isFinite(parsed)
                          ? clampDuration(parsed, durationUnit)
                          : 1,
                      );
                    }}
                    inputMode="numeric"
                    className="stepper-value"
                  />
                  <button
                    type="button"
                    aria-label={copy.increaseDuration}
                    onClick={() =>
                      setDurationValue((value) => clampDuration(value + 1, durationUnit))
                    }
                    disabled={durationValue >= maxDuration}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="duration-unit">{copy.unitLabels[durationUnit]}</span>
                <span className="duration-range">
                  1–{maxDuration} {copy.unitLabels[durationUnit]}
                </span>
              </div>
            </FormSection>

            <FormSection number={3} title={copy.modalTitle} hint={copy.preferencesCardDescription}>
              <div className="preference-callout">
                <span className="icon-tile tone-sky">
                  <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{copy.modalTitle}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {interests.length > 0
                      ? copy.preferencesBadge
                      : copy.noPreferencesBadge}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreferencesOpen(true)}
                  className="btn btn-secondary shrink-0 px-4 py-2 text-xs"
                >
                  {copy.preferencesCta}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </FormSection>

            <FormSection number={4} title={copy.placesTitle} hint={copy.placesHint}>
              <div className="field-shell">
                <ListChecks className="field-icon self-start" aria-hidden="true" />
                <label htmlFor="trip-places" className="sr-only">
                  {copy.placesTitle}
                </label>
                <textarea
                  id="trip-places"
                  value={placesText}
                  onChange={(event) => setPlacesText(event.target.value)}
                  placeholder={copy.placesPlaceholder}
                  rows={3}
                  className="field-control resize-y"
                />
              </div>
            </FormSection>

            <div className="form-actions">
              <p className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                  aria-hidden="true"
                />
                {t.location.privacy}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={handleReset} className="btn btn-secondary">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {copy.reset}
                </button>
                <button
                  type="submit"
                  disabled={!startPoint.trim() || building}
                  className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {building ? copy.generating : copy.generate}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-5">
          <div className="surface-card p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <Crosshair className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              {t.location.eyebrow}
            </p>
            {location ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-[var(--subtle)]">Latitude</dt>
                  <dd className="mt-1 font-medium tabular-nums">
                    {location.latitude.toFixed(5)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--subtle)]">Longitude</dt>
                  <dd className="mt-1 font-medium tabular-nums">
                    {location.longitude.toFixed(5)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--subtle)]">Accuracy</dt>
                  <dd className="mt-1 font-medium">±{Math.round(location.accuracy)} m</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{locationLabel}</p>
            )}
            <div className="mt-5 border-t pt-5" style={{ borderColor: "var(--border)" }}>
              <p className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]"
                  aria-hidden="true"
                />
                {copy.privacyDescription}
              </p>
            </div>
          </div>

          {generated && (
            <div className="surface-card p-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
                <MapPinned className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                {copy.suggestionTitle}
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">{copy.suggestionHint}</p>
              <ul className="mt-4 space-y-3">
                {generated.ideas.map((idea) => (
                  <li
                    key={idea.name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{idea.name}</span>
                      <span className="block text-xs text-[var(--subtle)]">{idea.region}</span>
                    </span>
                    {idea.distance !== null && (
                      <span className="shrink-0 text-xs font-semibold text-[var(--accent-strong)]">
                        {idea.distance} km
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <Link href="/planner/results" className="btn btn-primary mt-5 w-full">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {copy.resultsTitle}
              </Link>
            </div>
          )}

          <div className="surface-card p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              {copy.smartTitle}
            </p>
            <ol className="mt-4 space-y-3">
              {copy.smartSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--muted)]">
                  <span
                    className="step-pill !h-6 !w-6 shrink-0 !text-[11px]"
                    data-active="true"
                  >
                    {index + 1}
                  </span>
                  <span className="leading-6">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {savedAt && (
            <div
              className="surface-card p-6"
              role="status"
              style={{ borderColor: "var(--accent-border)", background: "var(--success-soft)" }}
            >
              <p className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
                {copy.savedTitle}
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                {copy.savedDescription}{" "}
                {new Date(savedAt).toLocaleString(LOCALE_META[locale].htmlLang)}
              </p>
            </div>
          )}

          <ScanSummary />
        </aside>
      </div>

      <PreferenceModal
        open={preferencesOpen}
        onClose={closePreferences}
        onApply={(preferences) =>
          setInterests(
            preferences.interests.length > 0 ? preferences.interests : interests,
          )
        }
      />
    </div>
  );
}
