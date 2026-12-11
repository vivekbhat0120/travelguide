from django.db import models

from apps.categories.models import Category


class Destination(models.Model):
    """A tourist destination with coordinates, categories, and visit metadata."""

    class BudgetLevel(models.TextChoices):
        LIGHT = "light", "Light"
        MODERATE = "moderate", "Moderate"
        COMFORT = "comfort", "Comfort"

    class Difficulty(models.TextChoices):
        EASY = "easy", "Easy"
        MODERATE = "moderate", "Moderate"
        CHALLENGING = "challenging", "Challenging"

    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    description = models.TextField()
    state = models.CharField(max_length=100, default="Karnataka")
    district = models.CharField(max_length=100, blank=True, default="")
    area_label = models.CharField(max_length=150, blank=True, default="")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    map_query = models.CharField(max_length=255, blank=True, default="")
    categories = models.ManyToManyField(Category, related_name="destinations", blank=True)
    styles = models.JSONField(default=list, blank=True)
    visit_minutes = models.PositiveIntegerField(default=90)
    best_time = models.CharField(max_length=50, blank=True, default="")
    budget_level = models.CharField(
        max_length=20, choices=BudgetLevel.choices, default=BudgetLevel.MODERATE
    )
    difficulty = models.CharField(
        max_length=20, choices=Difficulty.choices, default=Difficulty.EASY
    )
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("name",)
        indexes = [
            models.Index(fields=("state", "district")),
            models.Index(fields=("is_published",)),
        ]

    def __str__(self) -> str:
        return self.name


class Attraction(models.Model):
    """Specific attraction or activity located at a destination."""

    destination = models.ForeignKey(
        Destination, on_delete=models.CASCADE, related_name="attractions"
    )
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True, default="")
    activity_type = models.CharField(max_length=60, blank=True, default="")
    estimated_minutes = models.PositiveIntegerField(default=60)

    class Meta:
        ordering = ("id",)

    def __str__(self) -> str:
        return f"{self.name} ({self.destination.name})"


class DestinationImage(models.Model):
    """Image reference for a destination."""

    destination = models.ForeignKey(
        Destination, on_delete=models.CASCADE, related_name="images"
    )
    image_url = models.URLField(max_length=500)
    caption = models.CharField(max_length=200, blank=True, default="")
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ("-is_primary", "id")

    def __str__(self) -> str:
        return f"Image for {self.destination.name}"
