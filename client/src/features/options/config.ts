export type TravelOptionId = "explore" | "resorts" | "planner" | "preferences";

export type TravelOptionIconName = "compass" | "bed" | "route" | "sliders";
export type TravelOptionTone = "sky" | "emerald" | "violet" | "amber";

export interface TravelOption {
  id: TravelOptionId;
  icon: TravelOptionIconName;
  tone: TravelOptionTone;
}

/** Options are stable ids; all visible copy comes from the active dictionary. */
export const TRAVEL_OPTIONS: TravelOption[] = [
  { id: "explore", icon: "compass", tone: "sky" },
  { id: "resorts", icon: "bed", tone: "emerald" },
  { id: "planner", icon: "route", tone: "violet" },
  { id: "preferences", icon: "sliders", tone: "amber" },
];

export function isTravelOptionId(value: string): value is TravelOptionId {
  return TRAVEL_OPTIONS.some((option) => option.id === value);
}

export function getTravelOption(value: string | undefined): TravelOption | undefined {
  if (!value) return undefined;
  return TRAVEL_OPTIONS.find((option) => option.id === value);
}
