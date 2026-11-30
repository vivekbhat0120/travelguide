// A small local catalogue used by the on-device planner.
// Coordinates are decimal degrees so distance calculations work without a map SDK.

export const DEFAULT_START_POINT = {
  label: "Sirsi, Uttara Kannada",
  lat: 14.7726,
  lng: 74.8451,
};

export const PLACES = [
  {
    id: "sirsi-marikamba",
    key: "sirsi",
    name: "Marikamba Temple",
    area: "2 km from Sirsi",
    description: "The town's most loved temple, known for its carved pillars and annual car festival.",
    styles: ["culture", "family"],
    visitMinutes: 60,
    bestTime: "Morning",
    lat: 14.7699,
    lng: 74.8472,
    mapQuery: "Marikamba Temple, Sirsi, Karnataka",
  },
  {
    id: "yana-rocks",
    key: "yana",
    name: "Yana Rocks",
    area: "40 km from Sirsi",
    description: "Towering black limestone cliffs with a short forest walk and a temple at the base.",
    styles: ["nature", "adventure", "culture"],
    visitMinutes: 150,
    bestTime: "Early morning",
    lat: 14.8617,
    lng: 74.7556,
    mapQuery: "Yana Rocks, Uttara Kannada, Karnataka",
  },
  {
    id: "unchalli",
    key: "unchalli",
    name: "Unchalli Falls",
    area: "35 km from Sirsi",
    description: "A 116-metre cascade on the Aghanashini River, reached by a short forest trail.",
    styles: ["nature", "adventure"],
    visitMinutes: 150,
    bestTime: "Morning",
    lat: 14.4094,
    lng: 74.7475,
    mapQuery: "Unchalli Falls, Heggarne, Uttara Kannada, Karnataka",
  },
  {
    id: "katagada",
    key: "katagada",
    name: "Katagada Waterfalls",
    area: "Katagada, 16 km",
    description: "A quiet woodland stream and cascading falls, ideal for an unhurried half day.",
    styles: ["nature", "relax", "family"],
    visitMinutes: 120,
    bestTime: "Morning",
    lat: 14.8023,
    lng: 74.7134,
    mapQuery: "Katagada Waterfalls, Sirsi, Karnataka",
  },
  {
    id: "dandeli",
    key: "dandeli",
    name: "Dandeli Forest",
    area: "Dandeli, 42 km",
    description: "Dense evergreen forest, river views and easy nature trails for a slower pace.",
    styles: ["nature", "adventure", "family"],
    visitMinutes: 240,
    bestTime: "Morning",
    lat: 15.0297,
    lng: 74.6196,
    mapQuery: "Dandeli Wildlife Sanctuary, Karnataka",
  },
  {
    id: "jog-falls",
    key: "jog",
    name: "Jog Falls",
    area: "Sagara, 62 km",
    description: "One of India's tallest waterfalls, best viewed from the stepped viewpoint.",
    styles: ["nature", "adventure"],
    visitMinutes: 150,
    bestTime: "Morning",
    lat: 14.2308,
    lng: 74.6577,
    mapQuery: "Jog Falls, Shivamogga district, Karnataka",
  },
  {
    id: "gokarna",
    key: "gokarna",
    name: "Gokarna Beach",
    area: "Gokarna, 58 km",
    description: "A laid-back coastal town with clean beaches and a famous seaside temple.",
    styles: ["relax", "culture", "food"],
    visitMinutes: 240,
    bestTime: "Afternoon",
    lat: 14.4978,
    lng: 74.3151,
    mapQuery: "Gokarna Beach, Karnataka",
  },
  {
    id: "murudeshwar",
    key: "murudeshwar",
    name: "Murudeshwar Temple",
    area: "Murudeshwar, 78 km",
    description: "A seaside temple with a towering Shiva statue and sweeping Arabian Sea views.",
    styles: ["culture", "family", "food"],
    visitMinutes: 150,
    bestTime: "Morning",
    lat: 14.0911,
    lng: 74.6509,
    mapQuery: "Murudeshwar Temple, Karnataka",
  },
  {
    id: "kumta",
    key: "kumta",
    name: "Kumta Coast",
    area: "Kumta, 52 km",
    description: "A small harbour town with fresh seafood and a quiet stretch of coastline.",
    styles: ["food", "relax"],
    visitMinutes: 120,
    bestTime: "Evening",
    lat: 14.5156,
    lng: 74.3962,
    mapQuery: "Kumta Beach, Uttara Kannada, Karnataka",
  },
];

export function getStyleLabel(styleId, dictionary) {
  if (!dictionary) return styleId;
  return dictionary[`style.label.${styleId}`] ?? styleId;
}

const TIME_KEYS = {
  Morning: "time.morning",
  "Early morning": "time.earlyMorning",
  Afternoon: "time.afternoon",
  Evening: "time.evening",
};

export function localizePlace(place, t) {
  if (!place?.key) return place;

  return {
    ...place,
    name: t(`place.${place.key}.name`, {}, place.name),
    area: t(`place.${place.key}.area`, {}, place.area),
    description: t(`place.${place.key}.desc`, {}, place.description),
    bestTime: t(TIME_KEYS[place.bestTime] ?? "", {}, place.bestTime),
  };
}
