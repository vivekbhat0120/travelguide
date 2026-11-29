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

const PREFERENCES_KEY = "travel-guide:travel-preferences";

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && values.includes(value as T);
}

/** Travel preferences stay on the device across visits; no account is needed. */
export function saveTravelPreferences(preferences: TravelPreferences): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

export function loadTravelPreferences(): TravelPreferences | null {
  if (typeof window === "undefined") return null;

  const stored = window.localStorage.getItem(PREFERENCES_KEY);
  if (!stored) return null;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return null;

    const value = parsed as Partial<TravelPreferences>;
    const group =
      value.group === null || isOneOf(TRAVEL_GROUPS, value.group) ? value.group : null;
    const budget =
      value.budget === null || isOneOf(BUDGET_IDS, value.budget) ? value.budget : null;
    const duration =
      value.duration === null || isOneOf(DURATION_IDS, value.duration)
        ? value.duration
        : null;

    if (
      !Array.isArray(value.interests) ||
      typeof value.updatedAt !== "string"
    ) {
      return null;
    }

    const interests = value.interests.filter((interest): interest is InterestId =>
      isOneOf(INTEREST_IDS, interest),
    );

    return {
      group: group as TravelGroup | null,
      interests,
      budget: budget as BudgetId | null,
      duration: duration as DurationId | null,
      updatedAt: value.updatedAt,
    };
  } catch {
    return null;
  }
}

export function clearTravelPreferences(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PREFERENCES_KEY);
}
