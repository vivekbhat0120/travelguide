export const TRAVEL_GROUPS = ["solo", "couple", "family", "friends"] as const;
export type TravelGroup = (typeof TRAVEL_GROUPS)[number];

export const INTEREST_IDS = [
  "nature",
  "culture",
  "food",
  "adventure",
  "wellness",
  "photography",
] as const;
export type InterestId = (typeof INTEREST_IDS)[number];

export const BUDGET_IDS = ["value", "balanced", "premium"] as const;
export type BudgetId = (typeof BUDGET_IDS)[number];

export const DURATION_IDS = ["weekend", "short", "extended"] as const;
export type DurationId = (typeof DURATION_IDS)[number];

export interface TravelPreferences {
  group: TravelGroup | null;
  interests: InterestId[];
  budget: BudgetId | null;
  duration: DurationId | null;
  updatedAt: string;
}
