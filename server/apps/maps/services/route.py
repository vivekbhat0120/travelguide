
import requests


OSRM_TRIP_URL = "https://router.project-osrm.org/trip/v1/driving"


def generate_circular_route(start_latitude, start_longitude, destinations):
    coordinates = [
        f"{start_longitude},{start_latitude}"
    ]

    for place in destinations:
        coordinates.append(
            f"{place.longitude},{place.latitude}"
        )

    if len(coordinates) < 2:
        return {
            "success": False,
            "error": "Select at least one destination."
        }

    coordinate_string = ";".join(coordinates)

    params = {
        "roundtrip": "true",
        "source": "first",
        "destination": "any",
        "overview": "full",
        "geometries": "geojson",
        "steps": "false",
    }

    try:
        response = requests.get(
            f"{OSRM_TRIP_URL}/{coordinate_string}",
            params=params,
            timeout=30,
        )

        response.raise_for_status()
        data = response.json()

        if data.get("code") != "Ok" or not data.get("trips"):
            return {
                "success": False,
                "error": "Could not generate a road route."
            }

        trip = data["trips"][0]

        return {
            "success": True,
            "distance_km": round(trip["distance"] / 1000, 2),
            "duration_minutes": round(trip["duration"] / 60),
            "geometry": trip["geometry"],
            "waypoints": data.get("waypoints", []),
        }

    except requests.RequestException as error:
        return {
            "success": False,
            "error": str(error),
        }
