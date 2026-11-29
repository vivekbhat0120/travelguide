"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  MapPinned,
  Navigation,
  Pencil,
  RotateCcw,
  Route,
  Sparkles,
  Trash2,
} from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { usePreferences } from "@/components/PreferencesProvider";
import { ScanSummary } from "@/features/options/ScanSummary";
import {
  buildItinerary,
  recalculateStops,
  type PlanStop,
  type PlannerCopy,
} from "@/features/planner/itinerary";
import { fallbackPlaceImage } from "@/features/planner/placeImage";
import { LOCALE_META, interpolate } from "@/lib/i18n";
import { clearTripPlan, loadTripPlan, saveTripPlan } from "@/services/tripPlan";
import type { TripPlanInput } from "@/types/planner";

function formatDuration(minutes: number, copy: PlannerCopy): string {
  if (minutes < 60) return `${minutes} ${copy.minutesShort}`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0
    ? `${hours} ${copy.hoursShort} ${rest} ${copy.minutesShort}`
    : `${hours} ${copy.hoursShort}`;
}

function directionUrl(stop: PlanStop): string {
  const destination =
    stop.latitude !== null && stop.longitude !== null
      ? `${stop.latitude},${stop.longitude}`
      : encodeURIComponent(
          `${stop.name}${stop.region ? `, ${stop.region}` : ""}`,
        );
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;
}

function PlaceImage({ stop, alt }: { stop: PlanStop; alt: string }) {
  const [src, setSrc] = useState(stop.image || fallbackPlaceImage(stop.name));

  useEffect(() => {
    setSrc(stop.image || fallbackPlaceImage(stop.name));
  }, [stop.image, stop.name]);

  return (
    <div className="place-image-wrap">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="place-image"
        onError={() => setSrc(fallbackPlaceImage(stop.name))}
      />
      <span className="place-slot">{stop.slotLabel}</span>
    </div>
  );
}

function StatChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="summary-stat">
      <span className="summary-stat-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-[var(--subtle)]">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

export function PlanResultsExperience() {
  const router = useRouter();
  const { t, locale } = usePreferences();
  const copy = t.planner;
  const [plan, setPlan] = useState<TripPlanInput | null>(null);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [recentRemoval, setRecentRemoval] = useState(false);

  useEffect(() => {
    const stored = loadTripPlan();
    setPlan(stored);
    setRemovedIds(stored?.removedStopIds ?? []);
    setReady(true);
  }, []);

  const generated = plan
    ? buildItinerary({
        location: plan.location,
        duration: plan.duration,
        interests: plan.interests,
        places: plan.places,
        copy,
      })
    : null;

  const activeStops = (generated?.stops ?? []).filter(
    (stop) => !removedIds.includes(stop.id),
  );
  const recalculated = recalculateStops(activeStops, plan?.location ?? null);
  const activeIds = new Set(activeStops.map((stop) => stop.id));

  function persistRemovals(next: string[], currentPlan: TripPlanInput) {
    setRemovedIds(next);
    saveTripPlan({ ...currentPlan, removedStopIds: next });
    setRecentRemoval(true);
  }

  function handleRemove(stopId: string) {
    if (!plan) return;
    const next = removedIds.includes(stopId)
      ? removedIds
      : [...removedIds, stopId];
    persistRemovals(next, plan);
  }

  function handleRestore() {
    if (!plan) return;
    persistRemovals([], plan);
    setRecentRemoval(false);
  }

  function handleDownload(stop: PlanStop) {
    const lines = [
      stop.name,
      stop.region,
      "",
      interpolate(copy.visitTime, {
        time: formatDuration(stop.visitMinutes, copy),
      }),
      stop.distanceFromStartKm !== null
        ? interpolate(copy.fromStart, { distance: String(stop.distanceFromStartKm) })
        : "",
      stop.legKm !== null
        ? interpolate(copy.legDistance, { distance: String(stop.legKm) })
        : "",
      `Maps: ${directionUrl(stop)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${stop.id}-trip-stop.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (!ready) {
    return (
      <div className="page-container py-16 sm:py-24">
        <p className="section-copy text-center">{copy.generating}</p>
      </div>
    );
  }

  if (!plan || !generated) {
    return (
      <div className="page-container py-10 sm:py-14">
        <Link href="/planner" className="btn btn-ghost mb-7 -ml-3 px-3">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {copy.editPlan}
        </Link>
        <div className="glass-card mx-auto max-w-2xl p-8 text-center sm:p-12">
          <span className="icon-tile !h-14 !w-14 tone-violet mx-auto">
            <Compass className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
            {copy.noPlanTitle}
          </h1>
          <p className="section-copy mx-auto mt-3 text-sm">{copy.noPlanDescription}</p>
          <Link href="/planner" className="btn btn-primary mt-7">
            <Pencil className="h-4 w-4" aria-hidden="true" />
            {copy.editPlan}
          </Link>
        </div>
      </div>
    );
  }

  const durationLabel = `${plan.duration.value} ${copy.unitLabels[plan.duration.unit]}`;

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/planner" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {copy.editPlan}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.eyebrow}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.resultsTitle}
          </h1>
          <p className="section-copy mt-3">{copy.resultsDescription}</p>
        </div>
        <FlowSteps
          current={3}
          labels={[t.home.steps[0].title, t.home.steps[1].title, t.home.steps[2].title]}
        />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted)]">
          {interpolate(copy.generatedDescription, {
            start: plan.startPoint,
            duration: durationLabel,
          })}
        </p>
        <button
          type="button"
          onClick={() => {
            clearTripPlan();
            router.push("/planner");
          }}
          className="btn btn-secondary self-start px-4 py-2 text-xs"
        >
          <Route className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.reset}
        </button>
      </div>

      {generated.nearest && plan.location && (
        <p
          className="mb-6 rounded-2xl border px-4 py-3 text-sm"
          style={{
            borderColor: "var(--accent-border)",
            background: "var(--accent-soft)",
            color: "var(--accent-strong)",
          }}
        >
          <MapPinned className="mr-2 inline h-4 w-4" aria-hidden="true" />
          {interpolate(copy.distanceNote, {
            place: generated.nearest.name,
            distance: String(generated.nearest.distance ?? 0),
          })}
          {" · "}
          {interpolate(copy.accuracyNote, {
            accuracy: String(Math.round(plan.location.accuracy)),
          })}
        </p>
      )}

      <div className="summary-strip">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.summaryTitle}
        </p>
        <div className="summary-stats">
          <StatChip
            icon={<MapPinned className="h-4 w-4" aria-hidden="true" />}
            label={copy.totalPlaces}
            value={String(recalculated.totals.placeCount)}
          />
          <StatChip
            icon={<Route className="h-4 w-4" aria-hidden="true" />}
            label={copy.totalDistance}
            value={`${recalculated.totals.distanceKm} km`}
          />
          <StatChip
            icon={<Clock className="h-4 w-4" aria-hidden="true" />}
            label={copy.totalVisit}
            value={formatDuration(recalculated.totals.visitMinutes, copy)}
          />
          <StatChip
            icon={<Navigation className="h-4 w-4" aria-hidden="true" />}
            label={copy.totalTravel}
            value={formatDuration(recalculated.totals.travelMinutes, copy)}
          />
        </div>
        {recentRemoval && (
          <p className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2 text-xs" style={{ borderColor: "var(--accent-border)", background: "var(--success-soft)", color: "var(--success)" }} role="status">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.recalculated}
            <button
              type="button"
              onClick={handleRestore}
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.restorePlaces}
            </button>
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
        <section className="space-y-5" aria-label={copy.resultsTitle}>
          {activeStops.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <p className="text-sm text-[var(--muted)]">{copy.noStops}</p>
              <button type="button" onClick={handleRestore} className="btn btn-primary mt-5">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {copy.restorePlaces}
              </button>
            </div>
          ) : (
            generated.blocks.map((block) => {
              const blockStops = recalculated.stops.filter((stop) =>
                block.stopIds.includes(stop.id) && activeIds.has(stop.id),
              );
              if (blockStops.length === 0) return null;

              return (
                <article key={block.id} className="glass-card p-6 sm:p-8">
                  <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
                    <div className="flex items-center gap-3">
                      <span className="icon-tile tone-violet">
                        <Clock className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h2 className="text-xl font-bold tracking-tight">{block.label}</h2>
                    </div>
                    <span className="text-xs text-[var(--subtle)]">
                      {interpolate(copy.stopCount, { count: String(blockStops.length) })}
                    </span>
                  </header>

                  <div className="space-y-4">
                    {blockStops.map((stop) => (
                      <div key={stop.id} className="place-card">
                        <PlaceImage
                          stop={stop}
                          alt={interpolate(copy.imageAlt, { name: stop.name })}
                        />
                        <div className="place-body">
                          <div className="place-heading">
                            <h3 className="text-base font-bold tracking-tight">{stop.name}</h3>
                            {stop.region && (
                              <p className="text-xs text-[var(--subtle)]">{stop.region}</p>
                            )}
                          </div>

                          <div className="place-meta">
                            <span className="meta-chip">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {interpolate(copy.visitTime, {
                                time: formatDuration(stop.visitMinutes, copy),
                              })}
                            </span>
                            {stop.distanceFromStartKm !== null && (
                              <span className="meta-chip">
                                <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
                                {interpolate(copy.fromStart, {
                                  distance: String(stop.distanceFromStartKm),
                                })}
                              </span>
                            )}
                            {stop.legKm !== null && (
                              <span className="meta-chip">
                                <Route className="h-3.5 w-3.5" aria-hidden="true" />
                                {interpolate(copy.legDistance, {
                                  distance: String(stop.legKm),
                                })}
                              </span>
                            )}
                            {stop.travelMinutes > 0 && (
                              <span className="meta-chip">
                                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                                {interpolate(copy.travelTime, {
                                  time: formatDuration(stop.travelMinutes, copy),
                                })}
                              </span>
                            )}
                          </div>

                          <div className="place-actions">
                            <button
                              type="button"
                              onClick={() => handleDownload(stop)}
                              className="action-chip"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              {copy.download}
                            </button>
                            <a
                              href={directionUrl(stop)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="action-chip"
                            >
                              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                              {copy.direction}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleRemove(stop.id)}
                              className="action-chip danger"
                              aria-label={`${copy.removePlace}: ${stop.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {copy.removePlace}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {block.eveningActivity && (
                    <p className="mt-5 rounded-xl border px-4 py-3 text-xs leading-5 text-[var(--muted)]" style={{ borderColor: "var(--border)", background: "var(--surface-soft)" }}>
                      {block.eveningActivity}
                    </p>
                  )}
                </article>
              );
            })
          )}

          <p className="text-xs leading-5 text-[var(--subtle)]">{copy.aboutDescription}</p>
        </section>

        <aside className="space-y-5">
          <div className="surface-card p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
              {copy.savedTitle}
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {copy.savedDescription}
            </p>
            <p className="mt-3 text-xs text-[var(--subtle)]">
              {new Date(plan.updatedAt).toLocaleString(LOCALE_META[locale].htmlLang)}
            </p>
            <Link href="/planner" className="btn btn-primary mt-5 w-full">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {copy.editPlan}
            </Link>
          </div>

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
          </div>

          <ScanSummary />
        </aside>
      </div>
    </div>
  );
}
