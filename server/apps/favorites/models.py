from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.destinations.models import Destination
from apps.resorts.models import Resort


class Favorite(models.Model):
    """Saved destination or resort bookmarked by an authenticated user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favorites"
    )
    destination = models.ForeignKey(
        Destination,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="favorited_by",
    )
    resort = models.ForeignKey(
        Resort,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="favorited_by",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["user", "destination"],
                condition=Q(destination__isnull=False),
                name="unique_user_favorite_destination",
            ),
            models.UniqueConstraint(
                fields=["user", "resort"],
                condition=Q(resort__isnull=False),
                name="unique_user_favorite_resort",
            ),
        ]

    def __str__(self) -> str:
        target = self.destination or self.resort
        return f"Favorite<{self.user.email}: {target}>"
