import { PLACES } from "../data/places";
import { normalizePreferences } from "../data/preferences";

const STOP_LIMITS = { half: 3, full: 5, two: 8, three: 11, four: 14, five: 17 };
const TRAVEL_BUDGET_MINUTES = {
  half: 90,
  full: 180,
  two: 360,
  three: 540,
  four: 720,
  five: 900,
};
const PACE_STOP_FACTOR = { relaxed: 0.75, balanced: 1, active: 1.25 };
const PACE_TRAVEL_FACTOR = { relaxed: 0.8, balanced: 1, active: 1.2 };
const PREFERRED_TIMES = {
  morning: ["Morning", "Early morning"],
  afternoon: ["Afternoon", "Evening"],
  flexible: [],
};
const AVERAGE_SPEED_KMH = 25;

function distanceInKm(from, to) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const latDelta = toRadians(to.lat - from.lat);
  const lngDelta = toRadians(to.lng - from.lng);
  const a =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(lngDelta / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a));
}

function attachLegs(places, startPoint) {
  let previous = startPoint;

  return places.map((place) => {
    const distanceKm = distanceInKm(previous, place);
    const travelMinutes = Math.round((distanceKm / AVERAGE_SPEED_KMH) * 60);
    const stop = { ...place, distanceKm, travelMinutes };
    previous = place;
    return stop;
  });
}

function summarize(stops) {
  return {
    totalDistanceKm: stops.reduce((sum, stop) => sum + stop.distanceKm, 0),
    totalTravelMinutes: stops.reduce((sum, stop) => sum + stop.travelMinutes, 0),
    totalVisitMinutes: stops.reduce((sum, stop) => sum + stop.visitMinutes, 0),
  };
}

export function buildItinerary({ preferences, duration = "full", startPoint }) {
  const safePreferences = normalizePreferences(preferences);
  const selectedStyles = safePreferences.styles;
  const baseLimit = STOP_LIMITS[duration] ?? STOP_LIMITS.full;
  const baseTravelBudget =
    TRAVEL_BUDGET_MINUTES[duration] ?? TRAVEL_BUDGET_MINUTES.full;
  const limit = Math.max(
    2,
    Math.round(baseLimit * (PACE_STOP_FACTOR[safePreferences.pace] ?? 1))
  );
  const travelBudget = Math.round(
    baseTravelBudget * (PACE_TRAVEL_FACTOR[safePreferences.pace] ?? 1)
  );
  const preferredTimes = PREFERRED_TIMES[safePreferences.timeOfDay] ?? [];

  // Interests and time of day matter, but a short, comfortable route matters more.
  const ranked = [...PLACES]
    .map((place) => ({
      ...place,
      matchScore: selectedStyles.filter((style) => place.styles.includes(style)).length,
      timeScore: preferredTimes.includes(place.bestTime) ? 6 : 0,
      distanceFromStart: distanceInKm(startPoint, place),
    }))
    .sort((first, second) => {
      const firstScore =
        first.matchScore * 12 + first.timeScore - first.distanceFromStart;
      const secondScore =
        second.matchScore * 12 + second.timeScore - second.distanceFromStart;
      return secondScore - firstScore;
    });

  const chosen = [];
  let previous = startPoint;
  let travelMinutes = 0;

  for (const place of ranked) {
    if (chosen.length >= limit) break;

    const legMinutes = Math.round((distanceInKm(previous, place) / AVERAGE_SPEED_KMH) * 60);
    if (chosen.length > 0 && travelMinutes + legMinutes > travelBudget) continue;

    const { matchScore, distanceFromStart, ...cleanPlace } = place;
    chosen.push(cleanPlace);
    travelMinutes += legMinutes;
    previous = cleanPlace;
  }

  const stops = attachLegs(chosen, startPoint);

  return {
    duration,
    startPoint,
    preferences: safePreferences,
    stops,
    ...summarize(stops),
  };
}

export function recalculateItinerary(plan) {
  if (!plan) return plan;

  const stops = attachLegs(plan.stops ?? [], plan.startPoint);
  return {
    ...plan,
    stops,
    ...summarize(stops),
  };
}

export function isPlanValid(plan) {
  return Boolean(
    plan &&
      typeof plan === "object" &&
      Array.isArray(plan.stops) &&
      plan.startPoint &&
      typeof plan.startPoint.lat === "number"
  );
}
