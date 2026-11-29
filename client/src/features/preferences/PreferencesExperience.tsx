"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  Landmark,
  Mountain,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  Utensils,
  Wallet,
  Waves,
} from "lucide-react";
import { FlowSteps } from "@/components/FlowSteps";
import { usePreferences } from "@/components/PreferencesProvider";
import { ScanSummary } from "@/features/options/ScanSummary";
import {
  clearTravelPreferences,
  loadTravelPreferences,
  saveTravelPreferences,
} from "@/services/travelPreferences";
import {
  BUDGET_IDS,
  DURATION_IDS,
  INTEREST_IDS,
  TRAVEL_GROUPS,
  type BudgetId,
  type DurationId,
  type InterestId,
  type TravelGroup,
  type TravelPreferences,
} from "@/types/preferences";

interface Draft {
  group: TravelGroup | null;
  interests: InterestId[];
  budget: BudgetId | null;
  duration: DurationId | null;
}

function emptyDraft(): Draft {
  return { group: null, interests: [], budget: null, duration: null };
}

const GROUP_ICONS = {
  solo: User,
  couple: Heart,
  family: Users,
  friends: Users,
} as const;

const INTEREST_ICONS = {
  nature: Mountain,
  culture: Landmark,
  food: Utensils,
  adventure: Compass,
  wellness: Waves,
  photography: Camera,
} as const;

const BUDGET_ICONS = {
  value: Wallet,
  balanced: Wallet,
  premium: Sparkles,
} as const;

const DURATION_ICONS = {
  weekend: CalendarDays,
  short: Clock,
  extended: CalendarDays,
} as const;

export function PreferencesExperience() {
  const { t } = usePreferences();
  const copy = t.preferences;

  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saved, setSaved] = useState<TravelPreferences | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    const stored = loadTravelPreferences();
    if (!stored) return;

    setDraft({
      group: stored.group,
      interests: stored.interests,
      budget: stored.budget,
      duration: stored.duration,
    });
    setSaved(stored);
  }, []);

  const canSave = draft.group !== null && draft.interests.length > 0;
  const hasDraft =
    draft.group !== null ||
    draft.interests.length > 0 ||
    draft.budget !== null ||
    draft.duration !== null;

  function updateDraft(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setJustSaved(false);
  }

  function toggleInterest(interest: InterestId) {
    setDraft((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((id) => id !== interest)
        : [...current.interests, interest],
    }));
    setJustSaved(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;

    const record: TravelPreferences = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };

    saveTravelPreferences(record);
    setSaved(record);
    setJustSaved(true);
  }

  function handleReset() {
    clearTravelPreferences();
    setDraft(emptyDraft());
    setSaved(null);
    setJustSaved(false);
  }

  const summaryRows = saved
    ? [
        {
          label: copy.summaryLabels.group,
          value: saved.group ? copy.group[saved.group] : copy.notSet,
        },
        {
          label: copy.summaryLabels.interests,
          value: saved.interests.length
            ? saved.interests.map((id) => copy.interest[id]).join(", ")
            : copy.notSet,
        },
        {
          label: copy.summaryLabels.budget,
          value: saved.budget ? copy.budget[saved.budget] : copy.notSet,
        },
        {
          label: copy.summaryLabels.duration,
          value: saved.duration ? copy.duration[saved.duration] : copy.notSet,
        },
      ]
    : [];

  return (
    <div className="page-container py-10 sm:py-14">
      <Link href="/options" className="btn btn-ghost mb-7 -ml-3 px-3">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.common.backToOptions}
      </Link>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow-pill">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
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

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <section className="glass-card p-6 sm:p-9">
          <span className="icon-tile !h-14 !w-14 tone-amber">
            <SlidersHorizontal className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
            {copy.formTitle}
          </h2>
          <p className="section-copy mt-2 text-sm">{copy.formDescription}</p>

          {justSaved && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-2xl border p-4"
              style={{
                borderColor: "var(--accent-border)",
                background: "var(--success-soft)",
              }}
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  {copy.savedTitle}
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  {copy.savedDescription}
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <fieldset className="mt-8">
              <legend className="text-sm font-semibold text-[var(--text)]">
                {copy.groupsTitle}
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {TRAVEL_GROUPS.map((group) => {
                  const selected = draft.group === group;
                  const Icon = GROUP_ICONS[group];

                  return (
                    <label
                      key={group}
                      className="preference-option"
                      data-selected={selected}
                    >
                      <input
                        type="radio"
                        name="travel-group"
                        value={group}
                        checked={selected}
                        onChange={() => updateDraft({ group })}
                        className="sr-only"
                      />
                      <span className="preference-icon">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-semibold">
                        {copy.group[group]}
                      </span>
                      <span className="preference-check" aria-hidden="true">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="text-sm font-semibold text-[var(--text)]">
                {copy.interestsTitle}
              </legend>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {copy.interestsHint}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {INTEREST_IDS.map((interest) => {
                  const selected = draft.interests.includes(interest);
                  const Icon = INTEREST_ICONS[interest];

                  return (
                    <label
                      key={interest}
                      className="preference-option"
                      data-selected={selected}
                    >
                      <input
                        type="checkbox"
                        name="interests"
                        value={interest}
                        checked={selected}
                        onChange={() => toggleInterest(interest)}
                        className="sr-only"
                      />
                      <span className="preference-icon">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-semibold">
                        {copy.interest[interest]}
                      </span>
                      <span className="preference-check" aria-hidden="true">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="text-sm font-semibold text-[var(--text)]">
                {copy.budgetTitle}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {BUDGET_IDS.map((budget) => {
                  const selected = draft.budget === budget;
                  const Icon = BUDGET_ICONS[budget];

                  return (
                    <label
                      key={budget}
                      className="preference-pill"
                      data-selected={selected}
                    >
                      <input
                        type="radio"
                        name="budget"
                        value={budget}
                        checked={selected}
                        onChange={() => updateDraft({ budget })}
                        className="sr-only"
                      />
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.budget[budget]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="text-sm font-semibold text-[var(--text)]">
                {copy.durationTitle}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {DURATION_IDS.map((duration) => {
                  const selected = draft.duration === duration;
                  const Icon = DURATION_ICONS[duration];

                  return (
                    <label
                      key={duration}
                      className="preference-pill"
                      data-selected={selected}
                    >
                      <input
                        type="radio"
                        name="duration"
                        value={duration}
                        checked={selected}
                        onChange={() => updateDraft({ duration })}
                        className="sr-only"
                      />
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.duration[duration]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div
              className="mt-8 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderColor: "var(--border)" }}
            >
              <p className="text-xs leading-5 text-[var(--muted)]">
                {canSave ? copy.canSaveHint : copy.requiredHint}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!saved && !hasDraft}
                  className="btn btn-secondary disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {copy.reset}
                </button>
                <button
                  type="submit"
                  disabled={!canSave}
                  className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                >
                  {justSaved ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  {justSaved ? copy.saved : copy.save}
                </button>
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-5">
          <div className="surface-card p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <SlidersHorizontal
                className="h-3.5 w-3.5 text-[var(--accent)]"
                aria-hidden="true"
              />
              {copy.summaryTitle}
            </p>
            {saved ? (
              <dl className="mt-4 space-y-3">
                {summaryRows.map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs text-[var(--subtle)]">{row.label}</dt>
                    <dd className="mt-1 text-sm font-medium leading-6 text-[var(--text)]">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                {copy.emptySummary}
              </p>
            )}
          </div>

          <div className="surface-card p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--subtle)]">
              <ShieldCheck
                className="h-3.5 w-3.5 text-[var(--accent)]"
                aria-hidden="true"
              />
              {copy.privacyTitle}
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {copy.privacyDescription}
            </p>
            <div
              className="mt-5 border-t pt-5"
              style={{ borderColor: "var(--border)" }}
            >
              <p className="text-sm font-semibold text-[var(--text)]">
                {copy.continueTitle}
              </p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {copy.continueDescription}
              </p>
            </div>
            <Link href="/options" className="btn btn-secondary mt-5 w-full">
              {t.nav.options}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ScanSummary />
        </aside>
      </div>
    </div>
  );
}
