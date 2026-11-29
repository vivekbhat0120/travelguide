import type { InterestId } from "@/types/preferences";
import type { UserLocation } from "@/services/location";

export const PLANNER_DAY_COUNTS = [1, 2, 3, 5, 7] as const;
export const PLANNER_HOUR_COUNTS = [2, 4, 6, 8] as const;
export const DURATION_UNITS = ["day", "hour"] as const;

export type DurationUnit = (typeof DURATION_UNITS)[number];

export interface TripDuration {
  value: number;
  unit: DurationUnit;
}

export interface TripPlanInput {
  startPoint: string;
  duration: TripDuration;
  interests: InterestId[];
  places: string[];
  location: UserLocation | null;
  /** Places the traveller removed from the generated plan. */
  removedStopIds?: string[];
  updatedAt: string;
}
