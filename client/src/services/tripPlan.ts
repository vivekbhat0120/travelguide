import { isUserLocation } from "@/services/location";
import { INTEREST_IDS, type InterestId } from "@/types/preferences";
import {
  DURATION_UNITS,
  type DurationUnit,
  type TripDuration,
  type TripPlanInput,
} from "@/types/planner";

const PLAN_KEY = "travel-guide:trip-plan";

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && values.includes(value as T);
}

function readDuration(value: Record<string, unknown>): TripDuration | null {
  // Older plans stored a flat `days` value.
  const raw =
    value.duration && typeof value.duration === "object"
      ? (value.duration as Record<string, unknown>)
      : { value: value.days, unit: "day" };

  if (typeof raw.value !== "number" || !Number.isFinite(raw.value)) return null;
  if (!isOneOf(DURATION_UNITS, raw.unit)) return null;

  const max = raw.unit === "hour" ? 24 : 14;
  return {
    value: Math.min(max, Math.max(1, Math.round(raw.value))),
    unit: raw.unit as DurationUnit,
  };
}

/** The last planner inputs stay on this device so the plan can be rebuilt. */
export function saveTripPlan(plan: TripPlanInput): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
}

export function loadTripPlan(): TripPlanInput | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(PLAN_KEY);
  if (!stored) return null;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object") return null;
    const value = parsed as Record<string, unknown>;
    const duration = readDuration(value);

    if (
      typeof value.startPoint !== "string" ||
      !duration ||
      !Array.isArray(value.interests) ||
      !Array.isArray(value.places) ||
      typeof value.updatedAt !== "string"
    ) {
      return null;
    }

    const interests = value.interests.filter((interest): interest is InterestId =>
      isOneOf(INTEREST_IDS, interest),
    );
    const places = value.places.filter((place): place is string => typeof place === "string");
    const location = isUserLocation(value.location) ? value.location : null;
    const removedStopIds = Array.isArray(value.removedStopIds)
      ? value.removedStopIds.filter((id): id is string => typeof id === "string")
      : [];

    return {
      startPoint: value.startPoint,
      duration,
      interests,
      places,
      location,
      removedStopIds,
      updatedAt: value.updatedAt,
    };
  } catch {
    return null;
  }
}

export function clearTripPlan(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PLAN_KEY);
}
