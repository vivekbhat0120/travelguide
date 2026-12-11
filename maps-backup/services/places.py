
import requests


OVERPASS_URL = "https://overpass-api.de/api/interpreter"


def find_nearby_places(latitude, longitude, radius=5000):
    """
    Find nearby tourist attractions, restaurants,
    temples, beaches and other places using OpenStreetMap.
    """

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

    try:
        response = requests.post(
            OVERPASS_URL,
            data={"data": query},
            timeout=60,
            headers={
                "User-Agent": "TravelGuideApp/1.0 (development project)",
                "Accept": "application/json",
            }
        )

        response.raise_for_status()
        data = response.json()

        places = []

        for element in data.get("elements", []):
            tags = element.get("tags", {})

            latitude_value = element.get("lat")
            longitude_value = element.get("lon")

            if element.get("type") == "way":
                center = element.get("center", {})
                latitude_value = center.get("lat")
                longitude_value = center.get("lon")

            if latitude_value is None or longitude_value is None:
                continue

            places.append({
                "id": element.get("id"),
                "name": tags.get("name", "Unnamed place"),
                "latitude": latitude_value,
                "longitude": longitude_value,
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

    except requests.RequestException as error:
        return {
            "success": False,
            "error": str(error),
            "places": []
        }
