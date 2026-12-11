
const API_BASE_URL = "http://127.0.0.1:8000/api/v1/maps";

export async function fetchNearbyPlaces(
  latitude,
  longitude,
  radius = 10000
) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    radius,
  });

  const response = await fetch(
    `${API_BASE_URL}/nearby/?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch nearby places");
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Unable to find nearby places");
  }

  return data.places;
}

export async function fetchDestinations() {
  const response = await fetch(
    `${API_BASE_URL}/destinations/`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch destinations");
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error("Unable to load destinations");
  }

  return data.places;
}

export async function generateCircularRoute(
  startLocation,
  selectedPlaces
) {
  const response = await fetch(`${API_BASE_URL}/route/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      latitude: startLocation.latitude,
      longitude: startLocation.longitude,
      destination_ids: selectedPlaces.map((place) => place.id),
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || "Unable to generate circular route"
    );
  }

  return data;
}
