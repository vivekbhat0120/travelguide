export function formatMinutes(totalMinutes, t) {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const hourLabel = t?.("unit.hourShort", {}, "hr") ?? "hr";
  const minuteLabel = t?.("unit.minuteShort", {}, "min") ?? "min";

  if (!hours) return `${remainder} ${minuteLabel}`;
  if (!remainder) return `${hours} ${hourLabel}`;
  return `${hours} ${hourLabel} ${remainder} ${minuteLabel}`;
}

const CURRENT_LOCATION_LABELS = new Set(["Your current location", "Your location"]);

export function displayStartLabel(point, t) {
  if (!point?.label) return "";
  if (CURRENT_LOCATION_LABELS.has(point.label)) {
    return t?.("planner.start.current", {}, point.label) ?? point.label;
  }
  return point.label;
}

export function formatDistance(kilometres) {
  const value = Math.max(0, Math.round(kilometres));
  return value === 1 ? "1 km" : `${value} km`;
}

export function formatDurationLabel(durationId, t) {
  return t?.(`duration.${durationId}`, {}, "Full day") ?? "Full day";
}

export function buildMapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildDirectionsUrl(origin, destination) {
  const query = `${origin} to ${destination}`;
  return buildMapsUrl(query);
}
