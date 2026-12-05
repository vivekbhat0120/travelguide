from apps.destinations.models import Destination
from apps.recommendations.services import (
    DEFAULT_START_LAT,
    DEFAULT_START_LNG,
    haversine_km,
    recommend_destinations,
)

STOP_LIMITS = {"half": 3, "full": 5, "two": 8, "three": 11, "four": 14, "five": 17}
TRAVEL_BUDGET_MINUTES = {
    "half": 90,
    "full": 180,
    "two": 360,
    "three": 540,
    "four": 720,
    "five": 900,
}
DURATION_DAYS = {"half": 1, "full": 1, "two": 2, "three": 3, "four": 4, "five": 5}
PACE_STOP_FACTOR = {"relaxed": 0.75, "balanced": 1.0, "active": 1.25}
PACE_TRAVEL_FACTOR = {"relaxed": 0.8, "balanced": 1.0, "active": 1.2}
AVERAGE_SPEED_KMH = 25.0


def _leg_metrics(prev_lat: float, prev_lng: float, dest: Destination) -> tuple[float, int]:
    if dest.latitude is None or dest.longitude is None:
        return 0.0, 0
    dist_km = round(
        haversine_km(prev_lat, prev_lng, float(dest.latitude), float(dest.longitude)),
        2,
    )
    minutes = round((dist_km / AVERAGE_SPEED_KMH) * 60)
    return dist_km, minutes


def build_stop_dicts(
    destinations: list[Destination],
    *,
    duration: str = "full",
    start_lat: float = DEFAULT_START_LAT,
    start_lng: float = DEFAULT_START_LNG,
    reasons_by_id: dict[int, str] | None = None,
) -> tuple[list[dict], dict]:
    """Attach leg distances/times and assign day numbers across ordered stops."""
    days = DURATION_DAYS.get(duration, 1)
    per_day = max(1, round(len(destinations) / days)) if destinations else 1

    prev_lat, prev_lng = float(start_lat), float(start_lng)
    stops = []
    total_distance = 0.0
    total_travel = 0
    total_visit = 0

    for idx, dest in enumerate(destinations, start=1):
        dist_km, travel_min = _leg_metrics(prev_lat, prev_lng, dest)
        day_number = min(days, ((idx - 1) // per_day) + 1)

        stops.append(
            {
                "order": idx,
                "day_number": day_number,
                "destination": dest,
                "distance_from_prev_km": dist_km,
                "travel_minutes_from_prev": travel_min,
                "reason": (reasons_by_id or {}).get(dest.id, ""),
            }
        )

        total_distance += dist_km
        total_travel += travel_min
        total_visit += dest.visit_minutes

        if dest.latitude is not None and dest.longitude is not None:
            prev_lat = float(dest.latitude)
            prev_lng = float(dest.longitude)

    totals = {
        "total_distance_km": round(total_distance, 2),
        "total_travel_minutes": total_travel,
        "total_visit_minutes": total_visit,
    }
    return stops, totals


def generate_itinerary_plan(
    *,
    duration: str = "full",
    start_lat: float | None = None,
    start_lng: float | None = None,
    start_label: str = "Sirsi, Uttara Kannada",
    styles: list[str] | None = None,
    budget: str = "moderate",
    pace: str = "balanced",
    time_of_day: str = "flexible",
) -> dict:
    """Build a practical day-by-day itinerary matching traveler preferences."""
    lat = float(start_lat) if start_lat is not None else DEFAULT_START_LAT
    lng = float(start_lng) if start_lng is not None else DEFAULT_START_LNG

    base_limit = STOP_LIMITS.get(duration, STOP_LIMITS["full"])
    base_budget = TRAVEL_BUDGET_MINUTES.get(duration, TRAVEL_BUDGET_MINUTES["full"])
    limit = max(2, round(base_limit * PACE_STOP_FACTOR.get(pace, 1.0)))
    travel_budget = round(base_budget * PACE_TRAVEL_FACTOR.get(pace, 1.0))

    ranked = recommend_destinations(
        styles=styles,
        budget=budget,
        time_of_day=time_of_day,
        duration=duration,
        start_lat=lat,
        start_lng=lng,
        limit=50,
    )

    chosen: list[Destination] = []
    reasons_by_id: dict[int, str] = {}
    prev_lat, prev_lng = lat, lng
    accumulated_travel = 0

    for item in ranked:
        if len(chosen) >= limit:
            break
        dest = item.destination
        _, leg_minutes = _leg_metrics(prev_lat, prev_lng, dest)
        if chosen and (accumulated_travel + leg_minutes > travel_budget):
            continue

        chosen.append(dest)
        reasons_by_id[dest.id] = item.reason
        accumulated_travel += leg_minutes
        if dest.latitude is not None and dest.longitude is not None:
            prev_lat = float(dest.latitude)
            prev_lng = float(dest.longitude)

    stops, totals = build_stop_dicts(
        chosen,
        duration=duration,
        start_lat=lat,
        start_lng=lng,
        reasons_by_id=reasons_by_id,
    )

    return {
        "duration": duration,
        "budget": budget,
        "pace": pace,
        "starting_location": start_label,
        "start_latitude": lat,
        "start_longitude": lng,
        "stops": stops,
        **totals,
    }
