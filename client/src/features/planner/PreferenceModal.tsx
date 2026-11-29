"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Compass,
  Heart,
  Landmark,
  Mountain,
  SlidersHorizontal,
  User,
  Users,
  Utensils,
  Waves,
  Wallet,
  X,
} from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import {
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

interface PreferenceModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (preferences: TravelPreferences) => void;
}

export function PreferenceModal({ open, onClose, onApply }: PreferenceModalProps) {
  const { t } = usePreferences();
  const preferences = t.preferences;
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const stored = loadTravelPreferences();
    setDraft(
      stored
        ? {
            group: stored.group,
            interests: stored.interests,
            budget: stored.budget,
            duration: stored.duration,
          }
        : emptyDraft(),
    );

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const canSave = draft.group !== null && draft.interests.length > 0;

  function toggleInterest(interest: InterestId) {
    setDraft((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((id) => id !== interest)
        : [...current.interests, interest],
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;

    const record: TravelPreferences = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    saveTravelPreferences(record);
    onApply(record);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="surface-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="planner-preferences-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow-pill">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {preferences.eyebrow}
            </p>
            <h2
              id="planner-preferences-title"
              className="mt-3 text-2xl font-bold tracking-tight"
            >
              {t.planner.modalTitle}
            </h2>
            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
              {t.planner.modalDescription}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.common.closeMenu}
            className="btn btn-ghost shrink-0 px-2 py-2"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-7">
          <fieldset>
            <legend className="text-sm font-semibold">{preferences.groupsTitle}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TRAVEL_GROUPS.map((group) => {
                const selected = draft.group === group;
                const Icon = GROUP_ICONS[group];
                return (
                  <label
                    key={group}
                    className="preference-pill"
                    data-selected={selected}
                  >
                    <input
                      type="radio"
                      name="modal-group"
                      value={group}
                      checked={selected}
                      onChange={() => setDraft((current) => ({ ...current, group }))}
                      className="sr-only"
                    />
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{preferences.group[group]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold">{preferences.interestsTitle}</legend>
            <p className="mt-1 text-xs text-[var(--muted)]">{preferences.interestsHint}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
                      name="modal-interests"
                      value={interest}
                      checked={selected}
                      onChange={() => toggleInterest(interest)}
                      className="sr-only"
                    />
                    <span className="preference-icon">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold">
                      {preferences.interest[interest]}
                    </span>
                    <span className="preference-check" aria-hidden="true">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-7 sm:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-semibold">{preferences.budgetTitle}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {BUDGET_IDS.map((budget) => {
                  const selected = draft.budget === budget;
                  return (
                    <label
                      key={budget}
                      className="preference-pill"
                      data-selected={selected}
                    >
                      <input
                        type="radio"
                        name="modal-budget"
                        value={budget}
                        checked={selected}
                        onChange={() => setDraft((current) => ({ ...current, budget }))}
                        className="sr-only"
                      />
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      <span>{preferences.budget[budget]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold">{preferences.durationTitle}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {DURATION_IDS.map((duration) => {
                  const selected = draft.duration === duration;
                  return (
                    <label
                      key={duration}
                      className="preference-pill"
                      data-selected={selected}
                    >
                      <input
                        type="radio"
                        name="modal-duration"
                        value={duration}
                        checked={selected}
                        onChange={() => setDraft((current) => ({ ...current, duration }))}
                        className="sr-only"
                      />
                      <span>{preferences.duration[duration]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <div
            className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: "var(--border)" }}
          >
            <p className="text-xs leading-5 text-[var(--muted)]">
              {canSave ? preferences.canSaveHint : preferences.requiredHint}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={onClose} className="btn btn-secondary">
                {t.planner.modalCancel}
              </button>
              <button
                type="submit"
                disabled={!canSave}
                className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {t.planner.modalSave}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
