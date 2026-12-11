from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Manager for the email-based user model."""

    use_in_migrations = True

    def create_user(self, email: str, password: str | None = None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("role", User.Role.ADMIN)
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        TRAVELER = "traveler", "Traveler"
        OWNER = "owner", "Resort Owner"
        ADMIN = "admin", "Administrator"

    email = models.EmailField(unique=True)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.TRAVELER)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self) -> str:
        return self.email


class TravelerProfile(models.Model):
    """Voluntary travel preferences used for recommendations and trip planning."""

    class TravelGroup(models.TextChoices):
        SOLO = "solo", "Solo"
        COUPLE = "couple", "Couple"
        FAMILY = "family", "Family"
        FRIENDS = "friends", "Friends"

    class Budget(models.TextChoices):
        LIGHT = "light", "Light"
        MODERATE = "moderate", "Moderate"
        COMFORT = "comfort", "Comfort"

    class Pace(models.TextChoices):
        RELAXED = "relaxed", "Easy going"
        BALANCED = "balanced", "Balanced"
        ACTIVE = "active", "Active"

    class TimeOfDay(models.TextChoices):
        MORNING = "morning", "Morning"
        AFTERNOON = "afternoon", "Afternoon"
        FLEXIBLE = "flexible", "Any time"

    class Duration(models.TextChoices):
        HALF = "half", "Half day"
        FULL = "full", "A day"
        TWO = "two", "2 days"
        THREE = "three", "3 days"
        FOUR = "four", "4 days"
        FIVE = "five", "5 days"

    VALID_STYLES = ("nature", "culture", "food", "adventure", "family", "relax")

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    travel_group = models.CharField(
        max_length=30, choices=TravelGroup.choices, default=TravelGroup.COUPLE
    )
    preferred_styles = models.JSONField(default=list, blank=True)
    budget = models.CharField(max_length=20, choices=Budget.choices, default=Budget.MODERATE)
    pace = models.CharField(max_length=20, choices=Pace.choices, default=Pace.BALANCED)
    preferred_time_of_day = models.CharField(
        max_length=20, choices=TimeOfDay.choices, default=TimeOfDay.FLEXIBLE
    )
    preferred_duration = models.CharField(
        max_length=20, choices=Duration.choices, default=Duration.FULL
    )
    starting_location = models.CharField(max_length=150, blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"Profile<{self.user.email}>"
