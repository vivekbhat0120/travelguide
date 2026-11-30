const RESORTS = {
  "sirsi-retreat": {
    slug: "sirsi-retreat",
    name: "Sirsi Forest Retreat",
    tagline: "A calm base for the forests, falls and temples of Uttara Kannada.",
    location: "Sirsi, Uttara Kannada, Karnataka",
    checkIn: "Check-in from 2:00 PM",
    wifi: "Wi-Fi: Resort guest network",
    phone: "+91 94483 31531",
    email: "admin@treccompany.com",
    mapQuery: "Sirsi, Uttara Kannada, Karnataka",
  },
};

const DEFAULT_RESORT = {
  slug: "resort",
  name: "Your Resort Guide",
  tagline: "Everything you need for a comfortable stay and a simple day out.",
  location: "Uttara Kannada, Karnataka",
  checkIn: "Check-in from 2:00 PM",
  wifi: "Wi-Fi: Ask at reception",
  phone: "+91 94483 31531",
  email: "admin@treccompany.com",
  mapQuery: "Sirsi, Uttara Kannada, Karnataka",
};

export function getResort(slug) {
  return RESORTS[slug] ?? { ...DEFAULT_RESORT, slug };
}

export const RESORT_SECTIONS = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        id: "check-in",
        icon: "calendar",
        title: "Check-in & check-out",
        description: "Reception is open through the day. Check-in from 2:00 PM, check-out by 11:00 AM.",
        meta: ["Fast check-in", "Luggage support"],
      },
      {
        id: "wifi",
        icon: "wifi",
        title: "Wi-Fi & connectivity",
        description: "Connect to the guest network in all rooms and common areas. Password at reception.",
        meta: ["All rooms", "Common areas"],
      },
      {
        id: "housekeeping",
        icon: "sparkles",
        title: "Housekeeping",
        description: "Daily housekeeping between 9:00 AM and 1:00 PM. Request extras at the desk.",
        meta: ["Daily", "On request"],
      },
    ],
  },
  {
    id: "dining",
    label: "Dining",
    items: [
      {
        id: "breakfast",
        icon: "coffee",
        title: "Breakfast",
        description: "A simple South Indian breakfast with filter coffee, served in the dining hall.",
        meta: ["7:00 – 10:00 AM", "Included with stay"],
      },
      {
        id: "restaurant",
        icon: "utensils",
        title: "Multi-cuisine restaurant",
        description: "Locally sourced meals with a Karnataka focus. Private dining can be arranged.",
        meta: ["12:00 – 3:00 PM", "7:00 – 10:00 PM"],
      },
      {
        id: "room-service",
        icon: "leaf",
        title: "Room service",
        description: "Tea, snacks and light meals available through the day from the pantry.",
        meta: ["8:00 AM – 10:00 PM", "In-room"],
      },
    ],
  },
  {
    id: "activities",
    label: "Activities",
    items: [
      {
        id: "nature-walk",
        icon: "route",
        title: "Guided nature walk",
        description: "An easy one-hour walk through the surrounding plantation with a local guide.",
        meta: ["6:30 AM", "Meeting point: reception"],
      },
      {
        id: "nearby",
        icon: "map-pin",
        title: "Nearby places",
        description: "Yana Rocks, Katagada Falls and the town temple are all within a short drive.",
        meta: ["15–25 km", "Plan a day trip"],
      },
      {
        id: "evening",
        icon: "sun",
        title: "Evening at the grove",
        description: "A quiet outdoor seating area for sunset tea and informal gatherings.",
        meta: ["5:30 – 7:30 PM", "Weather permitting"],
      },
    ],
  },
  {
    id: "services",
    label: "Services",
    items: [
      {
        id: "travel-desk",
        icon: "compass",
        title: "Travel desk",
        description: "Local route advice, taxi arrangements and simple day plans at no extra cost.",
        meta: ["9:00 AM – 7:00 PM", "At reception"],
      },
      {
        id: "parking",
        icon: "car",
        title: "Parking & pickup",
        description: "On-site parking for guests. Airport and station pickup can be arranged in advance.",
        meta: ["Free parking", "On request"],
      },
      {
        id: "support",
        icon: "phone",
        title: "24/7 support",
        description: "Call or message the front desk at any hour for help during your stay.",
        meta: ["Front desk", "WhatsApp available"],
      },
    ],
  },
];
