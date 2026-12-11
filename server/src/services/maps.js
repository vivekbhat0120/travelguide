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