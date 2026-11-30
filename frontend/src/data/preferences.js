export const TRAVEL_STYLES = [
  { id: "nature", label: "Nature & views", icon: "leaf", detailKey: "style.detail.nature" },
  { id: "culture", label: "Temples & culture", icon: "temple", detailKey: "style.detail.culture" },
  { id: "food", label: "Food & cafés", icon: "coffee", detailKey: "style.detail.food" },
  { id: "adventure", label: "Adventure", icon: "mountain", detailKey: "style.detail.adventure" },
  { id: "family", label: "Family friendly", icon: "users", detailKey: "style.detail.family" },
  { id: "relax", label: "Slow & relaxing", icon: "sparkles", detailKey: "style.detail.relax" },
];

export const GROUP_SIZES = [
  { id: "solo", label: "Solo", icon: "compass", detailKey: "group.detail.solo" },
  { id: "couple", label: "Couple", icon: "mapPin", detailKey: "group.detail.couple" },
  { id: "family", label: "Family", icon: "users", detailKey: "group.detail.family" },
  { id: "friends", label: "Friends", icon: "users", detailKey: "group.detail.friends" },
];

export const BUDGET_OPTIONS = [
  { id: "light", label: "Light", icon: "leaf", detailKey: "budget.detail.light" },
  { id: "moderate", label: "Moderate", icon: "wallet", detailKey: "budget.detail.moderate" },
  { id: "comfort", label: "Comfort", icon: "sparkles", detailKey: "budget.detail.comfort" },
];

export const PACE_OPTIONS = [
  { id: "relaxed", label: "Easy going", icon: "leaf", detailKey: "pace.detail.relaxed" },
  { id: "balanced", label: "Balanced", icon: "compass", detailKey: "pace.detail.balanced" },
  { id: "active", label: "Active", icon: "route", detailKey: "pace.detail.active" },
];

export const TIME_OPTIONS = [
  { id: "morning", label: "Morning", icon: "sun", detailKey: "time.detail.morning" },
  { id: "afternoon", label: "Afternoon", icon: "sparkles", detailKey: "time.detail.afternoon" },
  { id: "flexible", label: "Any time", icon: "clock", detailKey: "time.detail.flexible" },
];

export const DURATION_OPTIONS = [
  { id: "half", label: "Half day", detail: "3–4 stops", icon: "sun" },
  { id: "full", label: "A day", detail: "4–6 stops", icon: "calendar" },
  { id: "two", label: "2 days", detail: "6–8 stops", icon: "route" },
  { id: "three", label: "3 days", detail: "8–10 stops", icon: "route" },
  { id: "four", label: "4 days", detail: "10–12 stops", icon: "route" },
  { id: "five", label: "5 days", detail: "12–14 stops", icon: "route" },
];

export const DEFAULT_PREFERENCES = {
  styles: ["nature", "culture"],
  group: "couple",
  budget: "moderate",
  pace: "balanced",
  timeOfDay: "flexible",
};

export function normalizePreferences(value) {
  if (!value || typeof value !== "object") return DEFAULT_PREFERENCES;

  const styleIds = TRAVEL_STYLES.map((item) => item.id);
  const groupIds = GROUP_SIZES.map((item) => item.id);
  const budgetIds = BUDGET_OPTIONS.map((item) => item.id);
  const paceIds = PACE_OPTIONS.map((item) => item.id);
  const timeIds = TIME_OPTIONS.map((item) => item.id);

  return {
    styles: Array.isArray(value.styles)
      ? value.styles.filter((id) => styleIds.includes(id))
      : DEFAULT_PREFERENCES.styles,
    group: groupIds.includes(value.group) ? value.group : DEFAULT_PREFERENCES.group,
    budget: budgetIds.includes(value.budget) ? value.budget : DEFAULT_PREFERENCES.budget,
    pace: paceIds.includes(value.pace) ? value.pace : DEFAULT_PREFERENCES.pace,
    timeOfDay: timeIds.includes(value.timeOfDay)
      ? value.timeOfDay
      : DEFAULT_PREFERENCES.timeOfDay,
  };
}
