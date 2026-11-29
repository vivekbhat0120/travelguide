import type { InterestId } from "@/types/preferences";

export interface PlaceIdea {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  interests: InterestId[];
  /** Photo used on the trip results cards. */
  image: string;
  /** A realistic, approximate time to spend at the place. */
  visitMinutes: number;
}

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

/**
 * A small on-device catalogue used to suggest nearby ideas and enrich the
 * generated plan with photos, coordinates and visit times. It keeps the
 * planner useful before the Django destination API is connected.
 */
export const PLACE_IDEAS: PlaceIdea[] = [
  {
    id: "sirsi",
    name: "Sirsi",
    region: "Uttara Kannada",
    latitude: 14.768,
    longitude: 74.708,
    interests: ["culture", "food", "nature"],
    image: photo("photo-1500530855697-b586d89ba3ee"),
    visitMinutes: 90,
  },
  {
    id: "yana",
    name: "Yana Rocks",
    region: "Uttara Kannada",
    latitude: 14.626,
    longitude: 74.716,
    interests: ["nature", "adventure", "photography"],
    image: photo("photo-1464822759023-fed622ff2c3b"),
    visitMinutes: 120,
  },
  {
    id: "katagada",
    name: "Katagada Waterfalls",
    region: "Uttara Kannada",
    latitude: 14.65,
    longitude: 74.69,
    interests: ["nature", "photography", "wellness"],
    image: photo("photo-1511497584788-876760111969"),
    visitMinutes: 90,
  },
  {
    id: "jog-falls",
    name: "Jog Falls",
    region: "Shivamogga",
    latitude: 14.23,
    longitude: 74.66,
    interests: ["nature", "photography", "adventure"],
    image: photo("photo-1470770841072-f978cf4d019e"),
    visitMinutes: 120,
  },
  {
    id: "gokarna",
    name: "Gokarna",
    region: "Uttara Kannada",
    latitude: 14.54,
    longitude: 74.32,
    interests: ["culture", "wellness", "photography", "food"],
    image: photo("photo-1507525428034-b723cf961d3e"),
    visitMinutes: 150,
  },
  {
    id: "dandeli",
    name: "Dandeli",
    region: "Uttara Kannada",
    latitude: 15.02,
    longitude: 74.6,
    interests: ["adventure", "nature", "wellness"],
    image: photo("photo-1441974231531-c6227db76b6e"),
    visitMinutes: 180,
  },
  {
    id: "murudeshwar",
    name: "Murudeshwar",
    region: "Uttara Kannada",
    latitude: 14.09,
    longitude: 74.65,
    interests: ["culture", "photography", "food"],
    image: photo("photo-1548013146-72479768bada"),
    visitMinutes: 120,
  },
  {
    id: "kumta",
    name: "Kumta",
    region: "Uttara Kannada",
    latitude: 14.42,
    longitude: 74.4,
    interests: ["culture", "food", "wellness"],
    image: photo("photo-1470252649378-9c29740c9fa8"),
    visitMinutes: 90,
  },
];

export function findPlaceIdea(name: string): PlaceIdea | null {
  const query = name.trim().toLowerCase();
  if (!query) return null;

  const exact = PLACE_IDEAS.find((place) => place.name.toLowerCase() === query);
  if (exact) return exact;

  return (
    PLACE_IDEAS.find((place) => {
      const candidate = place.name.toLowerCase();
      return candidate.includes(query) || query.includes(candidate);
    }) ?? null
  );
}
