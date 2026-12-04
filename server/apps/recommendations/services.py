import math
from dataclasses import dataclass

from apps.destinations.models import Destination

DEFAULT_START_LAT = 14.7726
DEFAULT_START_LNG = 74.8451

PREFERRED_TIME_LABELS = {
    "morning": {"Morning", "Early morning"},
    "afternoon": {"Afternoon", "Evening"},
    "flexible": set(),
}

BUDGET_RANK = {"light": 1, "moderate": 2, "comfort": 3}


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate great-circle distance in km. Isolated here for future routing-API swap."""
    earth_radius_km = 6371.0
    lat_delta = math.radians(lat2 - lat1)
    lng_delta = math.radians(lng2 - lng1)
    a = (
        math.sin(lat_delta / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(lng_delta / 2) ** 2
    )
    return 2.0 * earth_radius_km * math.asin(math.sqrt(a))


@dataclass
class ScoredDestination:
    destination: Destination
    score: float
    distance_km: float | None
    matched_styles: list[str]
    reason: str


def _build_reason(
    matched_styles: list[str], budget: str, duration: str | None, time_match: bool
) -> str:
    parts = []
    if matched_styles:
        parts.append(", ".join(matched_styles))
    if budget:
        parts.append(f"a {budget} budget")
    if duration:
        parts.append(f"a {duration} trip")
    if time_match:
        parts.append("your preferred time of day")

    if not parts:
        return "Recommended as a popular published destination."
    if len(parts) == 1:
        return f"Recommended because it matches {parts[0]}."
    return f"Recommended because you selected {', '.join(parts[:-1])} and {parts[-1]}."


def recommend_destinations(
    *,
    styles: list[str] | None = None,
    budget: str = "moderate",
    time_of_day: str = "flexible",
    duration: str | None = None,
    start_lat: float | None = None,
    start_lng: float | None = None,
    limit: int = 10,
) -> list[ScoredDestination]:
    """Rule-based recommendation engine over published destinations."""
    selected_styles = set(styles or [])
    preferred_times = PREFERRED_TIME_LABELS.get(time_of_day, set())
    max_budget_rank = BUDGET_RANK.get(budget, 2)
    has_start = start_lat is not None and start_lng is not None

    candidates = Destination.objects.filter(is_published=True).prefetch_related(
        "categories", "images"
    )
    scored: list[ScoredDestination] = []

    for dest in candidates:
        dest_budget_rank = BUDGET_RANK.get(dest.budget_level, 2)
        if dest_budget_rank > max_budget_rank:
            continue

        dest_styles = dest.styles or []
        matched_styles = [s for s in dest_styles if s in selected_styles]
        time_match = bool(preferred_times and dest.best_time in preferred_times)

        distance_km = None
        distance_penalty = 0.0
        if has_start and dest.latitude is not None and dest.longitude is not None:
            distance_km = round(
                haversine_km(
                    float(start_lat),
                    float(start_lng),
                    float(dest.latitude),
                    float(dest.longitude),
                ),
                2,
            )
            distance_penalty = distance_km

        score = (len(matched_styles) * 12.0) + (6.0 if time_match else 0.0) - distance_penalty
        reason = _build_reason(matched_styles, budget, duration, time_match)

        scored.append(
            ScoredDestination(
                destination=dest,
                score=round(score, 2),
                distance_km=distance_km,
                matched_styles=matched_styles,
                reason=reason,
            )
        )

    scored.sort(key=lambda item: item.score, reverse=True)
    return scored[:limit]
