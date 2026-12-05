from django.conf import settings
from django.db import models

from apps.destinations.models import Destination


class Itinerary(models.Model):
    """Saved travel itinerary belonging to a user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="itineraries"
    )
    name = models.CharField(max_length=150)
    starting_location = models.CharField(max_length=150, default="Sirsi, Uttara Kannada")
    start_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    start_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    duration = models.CharField(max_length=20, default="full")
    budget = models.CharField(max_length=20, default="moderate")
    preferences_snapshot = models.JSONField(default=dict, blank=True)
    total_distance_km = models.FloatField(default=0.0)
    total_travel_minutes = models.PositiveIntegerField(default=0)
    total_visit_minutes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Itineraries"
        ordering = ("-updated_at",)

    def __str__(self) -> str:
        return f"{self.name} ({self.user.email})"


class ItineraryStop(models.Model):
    """Ordered destination stop within a saved itinerary."""

    itinerary = models.ForeignKey(Itinerary, on_delete=models.CASCADE, related_name="stops")
    destination = models.ForeignKey(
        Destination, on_delete=models.CASCADE, related_name="itinerary_stops"
    )
    order = models.PositiveIntegerField(default=1)
    day_number = models.PositiveIntegerField(default=1)
    distance_from_prev_km = models.FloatField(default=0.0)
    travel_minutes_from_prev = models.PositiveIntegerField(default=0)
    notes = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        ordering = ("order", "id")

    def __str__(self) -> str:
        return f"Stop {self.order}: {self.destination.name}"
