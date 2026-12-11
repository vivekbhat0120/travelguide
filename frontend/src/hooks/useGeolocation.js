import { useCallback, useState } from "react";
import { DEFAULT_START_POINT, PLACES } from "../data/places";
import { readStoredValue, writeStoredValue } from "../lib/storage";
import { getCurrentLocation } from "../services/location";

function storedPoint() {
  const value = readStoredValue("location");
  if (value && typeof value.lat === "number" && typeof value.lng === "number") {
    return { label: value.label ?? "Your location", lat: value.lat, lng: value.lng };
  }
  return DEFAULT_START_POINT;
}

export function useGeolocation() {
  const [point, setPoint] = useState(storedPoint);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setError("unavailable");
      return;
    }

    setStatus("loading");
    setError("");

    getCurrentLocation()
      .then((location) => {
        const nextPoint = {
          label: location.placeName || "Your current location",
          lat: location.latitude,
          lng: location.longitude,
        };
        setPoint(nextPoint);
        setStatus("ready");
        writeStoredValue("location", nextPoint);
      })
      .catch(() => {
        setStatus("error");
        setError("denied");
      });
  }, []);

  const setManualPoint = useCallback((label) => {
    const trimmed = label.trim();
    if (!trimmed) return;

    const knownPoints = [
      DEFAULT_START_POINT,
      ...PLACES.map((place) => ({ label: place.name, lat: place.lat, lng: place.lng })),
    ];
    const normalizedInput = trimmed.toLowerCase();
    const match = knownPoints.find(
      (candidate) =>
        candidate.label.toLowerCase().includes(normalizedInput) ||
        normalizedInput.includes(candidate.label.toLowerCase())
    );

    const nextPoint = match
      ? { label: trimmed, lat: match.lat, lng: match.lng }
      : { ...DEFAULT_START_POINT, label: trimmed };

    setPoint(nextPoint);
    setStatus("manual");
    setError("");
  }, []);

  return { point, status, error, requestLocation, setManualPoint };
}
