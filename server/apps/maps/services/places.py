
import requests

OVERPASS_URLS = [
    "https://ovp.dresel.systems/api-as/interpreter",
]


def find_nearby_places(latitude, longitude, radius=5000):

    query = f"""
    [out:json][timeout:25];
    (
      node["tourism"~"attraction|viewpoint|museum"](around:{radius},{latitude},{longitude});
      way["tourism"~"attraction|viewpoint|museum"](around:{radius},{latitude},{longitude});

      node["amenity"~"restaurant|cafe"](around:{radius},{latitude},{longitude});
      way["amenity"~"restaurant|cafe"](around:{radius},{latitude},{longitude});

      node["natural"~"beach|waterfall"](around:{radius},{latitude},{longitude});
      way["natural"~"beach|waterfall"](around:{radius},{latitude},{longitude});

      node["historic"](around:{radius},{latitude},{longitude});
      way["historic"](around:{radius},{latitude},{longitude});

      node["amenity"="place_of_worship"](around:{radius},{latitude},{longitude});
      way["amenity"="place_of_worship"](around:{radius},{latitude},{longitude});
    );

    out center tags;
    """

    headers = {
        "User-Agent": "TravelGuideApp/1.0 (development project)",
        "Accept": "application/json",
    }

    errors = []

    for url in OVERPASS_URLS:
        try:
            print(f"Trying Overpass server: {url}")

            response = requests.post(
                url,
                data={"data": query},
                headers=headers,
                timeout=45
            )

            response.raise_for_status()

            if "json" not in response.headers.get("Content-Type", "").lower():
                raise ValueError("Server did not return JSON")

            data = response.json()

            places = []

            for element in data.get("elements", []):
                tags = element.get("tags", {})

                lat = element.get("lat")
                lon = element.get("lon")

                if element.get("type") == "way":
                    center = element.get("center", {})
                    lat = center.get("lat")
                    lon = center.get("lon")

                if lat is None or lon is None:
                    continue

                places.append({
                    "id": element.get("id"),
                    "name": tags.get("name", "Unnamed place"),
                    "latitude": lat,
                    "longitude": lon,
                    "category": (
                        tags.get("tourism")
                        or tags.get("amenity")
                        or tags.get("natural")
                        or tags.get("historic")
                        or "other"
                    ),
                    "address": tags.get("addr:full", "")
                })

            return {
                "success": True,
                "count": len(places),
                "places": places
            }

        except (requests.RequestException, ValueError) as error:
            print(f"Overpass server failed: {error}")
            errors.append(f"{url}: {error}")

    return {
        "success": False,
        "error": "All Overpass servers failed: " + " | ".join(errors),
        "places": []
    }
