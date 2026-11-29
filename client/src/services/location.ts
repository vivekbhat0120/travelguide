export type LocationStatus =
  | "idle"
  | "requesting"
  | "ready"
  | "denied"
  | "unavailable"
  | "error";

export interface UserLocation {
  latitude: number;
  longitude: number;
  /** Radius in metres reported by the browser. Lower is more accurate. */
  accuracy: number;
  capturedAt: string;
}

export interface LocationRecord {
  status: Exclude<LocationStatus, "idle" | "requesting">;
  location: UserLocation | null;
  checkedAt: string;
}

const LOCATION_KEY = "travel-guide:location";

/** One browser prompt at a time, even if two screens ask at once. */
let inFlight: Promise<LocationRecord> | null = null;

export function isUserLocation(value: unknown): value is UserLocation {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<UserLocation>;
  return (
    typeof candidate.latitude === "number" &&
    Number.isFinite(candidate.latitude) &&
    candidate.latitude >= -90 &&
    candidate.latitude <= 90 &&
    typeof candidate.longitude === "number" &&
    Number.isFinite(candidate.longitude) &&
    candidate.longitude >= -180 &&
    candidate.longitude <= 180 &&
    typeof candidate.accuracy === "number" &&
    Number.isFinite(candidate.accuracy) &&
    typeof candidate.capturedAt === "string"
  );
}

function isLocationRecord(value: unknown): value is LocationRecord {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<LocationRecord>;
  return (
    (candidate.status === "ready" ||
      candidate.status === "denied" ||
      candidate.status === "unavailable" ||
      candidate.status === "error") &&
    typeof candidate.checkedAt === "string" &&
    (candidate.location === null || isUserLocation(candidate.location))
  );
}

/** Coordinates are kept only in this browser; nothing is uploaded. */
export function loadLocationRecord(): LocationRecord | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(LOCATION_KEY);
  if (!stored) return null;
  try {
    const parsed: unknown = JSON.parse(stored);
    return isLocationRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadUserLocation(): UserLocation | null {
  const record = loadLocationRecord();
  return record?.location ?? null;
}

function saveLocationRecord(record: LocationRecord): LocationRecord {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(LOCATION_KEY, JSON.stringify(record));
  }
  return record;
}

export function clearLocationRecord(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCATION_KEY);
}

function statusFromError(error: GeolocationPositionError): LocationRecord["status"] {
  if (error.code === error.PERMISSION_DENIED) return "denied";
  if (error.code === error.POSITION_UNAVAILABLE) return "unavailable";
  return "error";
}

/**
 * Ask for the most accurate position the device can provide.
 * Call this directly from a scan or button event so the browser prompt appears
 * while the user action is still fresh.
 */
export function requestPreciseLocation(
  options: { force?: boolean } = {},
): Promise<LocationRecord> {
  const cached = loadLocationRecord();
  if (!options.force && cached?.status === "ready" && cached.location) {
    return Promise.resolve(cached);
  }
  if (inFlight && !options.force) return inFlight;

  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(
      saveLocationRecord({
        status: "unavailable",
        location: null,
        checkedAt: new Date().toISOString(),
      }),
    );
  }

  inFlight = new Promise<LocationRecord>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: UserLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          capturedAt: new Date(position.timestamp || Date.now()).toISOString(),
        };
        resolve(
          saveLocationRecord({
            status: "ready",
            location,
            checkedAt: new Date().toISOString(),
          }),
        );
      },
      (error) => {
        resolve(
          saveLocationRecord({
            status: statusFromError(error),
            location: null,
            checkedAt: new Date().toISOString(),
          }),
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      },
    );
  }).finally(() => {
    inFlight = null;
  });

  return inFlight;
}
