export type TravelOptionId = "explore" | "resorts" | "planner" | "preferences";

export type TravelOptionIconName = "compass" | "bed" | "route" | "sliders";

export interface TravelOption {
  id: TravelOptionId;
  title: string;
  description: string;
  icon: TravelOptionIconName;
  /** Static Tailwind classes so they are picked up at build time. */
  iconClass: string;
  tileClass: string;
  nextSteps: string[];
}

export const TRAVEL_OPTIONS: TravelOption[] = [
  {
    id: "explore",
    title: "Explore destinations",
    description: "Browse places to visit and discover what each one has to offer.",
    icon: "compass",
    iconClass: "bg-sky-100 text-sky-700",
    tileClass: "group-hover:border-sky-300 group-hover:bg-sky-50/60",
    nextSteps: [
      "Destination catalogue with search and category filters",
      "Destination detail pages with images and travel information",
      "Nearby attractions and best time to visit",
    ],
  },
  {
    id: "resorts",
    title: "Find a resort",
    description: "Look for stays, facilities, and activities that fit your trip.",
    icon: "bed",
    iconClass: "bg-emerald-100 text-emerald-700",
    tileClass: "group-hover:border-emerald-300 group-hover:bg-emerald-50/60",
    nextSteps: [
      "Public directory of approved resorts",
      "Resort details with accommodation and pricing information",
      "Location maps and contact details",
    ],
  },
  {
    id: "planner",
    title: "Plan my trip",
    description: "Turn your selected places into a simple day-by-day itinerary.",
    icon: "route",
    iconClass: "bg-violet-100 text-violet-700",
    tileClass: "group-hover:border-violet-300 group-hover:bg-violet-50/60",
    nextSteps: [
      "Choose a starting point and trip duration",
      "Build an editable day-wise itinerary",
      "Save plans to your traveler dashboard",
    ],
  },
  {
    id: "preferences",
    title: "Set my preferences",
    description: "Tell us what you enjoy so suggestions match your travel style.",
    icon: "sliders",
    iconClass: "bg-amber-100 text-amber-700",
    tileClass: "group-hover:border-amber-300 group-hover:bg-amber-50/60",
    nextSteps: [
      "Select travel group, interests, budget, and duration",
      "Save preferences to your traveler profile",
      "Use them for personalized recommendations",
    ],
  },
];

export function isTravelOptionId(value: string): value is TravelOptionId {
  return TRAVEL_OPTIONS.some((option) => option.id === value);
}

export function getTravelOption(value: string | undefined): TravelOption | undefined {
  if (!value) return undefined;
  return TRAVEL_OPTIONS.find((option) => option.id === value);
}
