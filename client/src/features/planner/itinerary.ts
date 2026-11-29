import {
  findPlaceIdea,
  PLACE_IDEAS,
  type PlaceIdea,
} from "@/features/planner/catalog";
import { distanceKm } from "@/lib/geo";
import { interpolate, type Dictionary } from "@/lib/i18n";
import type { UserLocation } from "@/services/location";
import type { InterestId } from "@/types/preferences";
import type { TripDuration } from "@/types/planner";

export type PlannerCopy = Dictionary["planner"];

export interface NearbyIdea {
  name: string;
  region: string;
  distance: number | null;
  score: number;
}

/** One visit on the plan. Metrics are recalculated whenever a stop is removed. */
export interface PlanStop {
  id: string;
  name: string;
  region: string;
  image: string;
  latitude: number | null;
  longitude: number | null;
  visitMinutes: number;
  slotLabel: string;
  activity: string;
  distanceFromStartKm: number | null;
  legKm: number | null;
  travelMinutes: number;
}

export interface PlanBlock {
  id: string;
  label: string;
  stopIds: string[];
  eveningActivity: string | null;
}

export interface PlanTotals {
  placeCount: number;
  distanceKm: number;
  travelMinutes: number;
  visitMinutes: number;
  totalMinutes: number;
}

export interface GeneratedPlan {
  blocks: PlanBlock[];
  stops: PlanStop[];
  ideas: NearbyIdea[];
  nearest: NearbyIdea | null;
  totals: PlanTotals;
}

interface RankedIdea extends NearbyIdea {
  place: PlaceIdea;
}

interface PlaceResolution {
  id: string;
  name: string;
  region: string;
  image: string;
  latitude: number | null;
  longitude: number | null;
  visitMinutes: number;
}

interface BuildItineraryInput {
  location: UserLocation | null;
  duration: TripDuration;
  interests: InterestId[];
  places: string[];
  copy: PlannerCopy;
}

const AVERAGE_SPEED_KMH = 25;

function rankIdeas(
  location: UserLocation | null,
  interests: InterestId[],
): RankedIdea[] {
  return PLACE_IDEAS.map((place) => {
    const distance = location
      ? distanceKm(
          location.latitude,
          location.longitude,
          place.latitude,
          place.longitude,
        )
      : null;
    const overlap = place.interests.filter((interest) =>
      interests.includes(interest),
    ).length;
    return {
      name: place.name,
      region: place.region,
      distance,
      score: overlap * 12 - (distance ?? 120) / 8,
      place,
    };
  }).sort((a, b) => b.score - a.score);
}

function activityFor(interests: InterestId[], index: number, copy: PlannerCopy): string {
  if (interests.length === 0) return copy.activities.fallback;
  return copy.activities[interests[index % interests.length]];
}

function resolvePlace(name: string, index: number): PlaceResolution {
  const trimmed = name.trim();
  const idea = findPlaceIdea(trimmed);
  const slug =
    trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `place-${index}`;

  return {
    id: idea ? idea.id : `custom-${slug}`,
    name: trimmed,
    region: idea?.region ?? "",
    image: idea?.image ?? "",
    latitude: idea?.latitude ?? null,
    longitude: idea?.longitude ?? null,
    visitMinutes: idea?.visitMinutes ?? 60,
  };
}

function buildPlacePool(
  ideas: RankedIdea[],
  places: string[],
  needed: number,
): PlaceResolution[] {
  const pool: PlaceResolution[] = [];
  const seen = new Set<string>();

  places.forEach((value, index) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const resolution = resolvePlace(trimmed, index);
    if (!seen.has(resolution.id)) {
      seen.add(resolution.id);
      pool.push(resolution);
    }
  });

  for (const idea of ideas) {
    if (pool.length >= needed) break;
    if (!seen.has(idea.place.id)) {
      seen.add(idea.place.id);
      pool.push(resolvePlace(idea.place.name, pool.length));
    }
  }

  return pool;
}

function makeStop(
  resolution: PlaceResolution,
  slotLabel: string,
  activity: string,
): PlanStop {
  return {
    id: resolution.id,
    name: resolution.name,
    region: resolution.region,
    image: resolution.image,
    latitude: resolution.latitude,
    longitude: resolution.longitude,
    visitMinutes: resolution.visitMinutes,
    slotLabel,
    activity,
    distanceFromStartKm: null,
    legKm: null,
    travelMinutes: 0,
  };
}

function applyMetrics(
  stops: PlanStop[],
  location: UserLocation | null,
): PlanStop[] {
  let previous: { latitude: number; longitude: number } | null = location
    ? { latitude: location.latitude, longitude: location.longitude }
    : null;

  return stops.map((stop) => {
    let distanceFromStartKm: number | null = null;
    let legKm: number | null = null;
    let travelMinutes = 0;

    if (stop.latitude !== null && stop.longitude !== null) {
      if (location) {
        distanceFromStartKm = distanceKm(
          location.latitude,
          location.longitude,
          stop.latitude,
          stop.longitude,
        );
      }
      if (previous) {
        legKm = distanceKm(
          previous.latitude,
          previous.longitude,
          stop.latitude,
          stop.longitude,
        );
        travelMinutes =
          legKm > 0 ? Math.max(8, Math.round((legKm / AVERAGE_SPEED_KMH) * 60)) : 0;
      }
      previous = { latitude: stop.latitude, longitude: stop.longitude };
    }

    return { ...stop, distanceFromStartKm, legKm, travelMinutes };
  });
}

export function calculateTotals(stops: PlanStop[]): PlanTotals {
  const distanceKm = stops.reduce((total, stop) => total + (stop.legKm ?? 0), 0);
  const travelMinutes = stops.reduce((total, stop) => total + stop.travelMinutes, 0);
  const visitMinutes = stops.reduce((total, stop) => total + stop.visitMinutes, 0);

  return {
    placeCount: stops.length,
    distanceKm,
    travelMinutes,
    visitMinutes,
    totalMinutes: travelMinutes + visitMinutes,
  };
}

/** Recompute route distances and times for the stops that are still in the plan. */
export function recalculateStops(
  stops: PlanStop[],
  location: UserLocation | null,
): { stops: PlanStop[]; totals: PlanTotals } {
  const measured = applyMetrics(stops, location);
  return { stops: measured, totals: calculateTotals(measured) };
}

/** Deterministic, on-device itinerary: no network call, no API key. */
export function buildItinerary({
  location,
  duration,
  interests,
  places,
  copy,
}: BuildItineraryInput): GeneratedPlan {
  const ranked = rankIdeas(location, interests);
  const ideas = ranked.map(({ name, region, distance, score }) => ({
    name,
    region,
    distance,
    score,
  }));
  const isHourly = duration.unit === "hour";
  const slotCount = isHourly ? duration.value : duration.value * 2;
  const pool = buildPlacePool(ranked, places, slotCount);

  const stops: PlanStop[] = [];
  const blocks: PlanBlock[] = [];

  if (isHourly) {
    const stopIds: string[] = [];
    for (let index = 0; index < duration.value; index += 1) {
      const resolution = pool[index];
      if (!resolution) continue;
      const stop = makeStop(
        resolution,
        interpolate(copy.hourLabel, { hour: String(index + 1) }),
        activityFor(interests, index, copy),
      );
      stops.push(stop);
      stopIds.push(stop.id);
    }
    if (stopIds.length > 0) {
      blocks.push({
        id: "hour-plan",
        label: interpolate(copy.hourPlanLabel, { count: String(duration.value) }),
        stopIds,
        eveningActivity: null,
      });
    }
  } else {
    for (let day = 0; day < duration.value; day += 1) {
      const stopIds: string[] = [];
      [copy.slots.morning, copy.slots.afternoon].forEach((slot, slotIndex) => {
        const resolution = pool[day * 2 + slotIndex];
        if (!resolution) return;
        const stop = makeStop(
          resolution,
          slot,
          activityFor(interests, day * 2 + slotIndex, copy),
        );
        stops.push(stop);
        stopIds.push(stop.id);
      });
      if (stopIds.length > 0) {
        blocks.push({
          id: `day-${day + 1}`,
          label: interpolate(copy.dayLabel, { day: String(day + 1) }),
          stopIds,
          eveningActivity: interpolate(copy.slotDetails.evening, {
            activity: activityFor(interests, day + 2, copy),
          }),
        });
      }
    }
  }

  const measured = applyMetrics(stops, location);
  return {
    blocks,
    stops: measured,
    ideas: ideas.slice(0, 4),
    nearest: ideas[0] ?? null,
    totals: calculateTotals(measured),
  };
}
