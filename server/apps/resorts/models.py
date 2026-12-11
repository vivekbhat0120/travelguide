from django.conf import settings
from django.db import models


class Resort(models.Model):
    """Resort listing owned by a resort owner and approved by an admin."""

    class ApprovalStatus(models.TextChoices):
        PENDING = "pending", "Pending Approval"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        SUSPENDED = "suspended", "Suspended"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="resorts"
    )
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=160, unique=True)
    tagline = models.CharField(max_length=255, blank=True, default="")
    description = models.TextField(blank=True, default="")
    location = models.CharField(max_length=200)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    map_query = models.CharField(max_length=255, blank=True, default="")
    phone = models.CharField(max_length=40, blank=True, default="")
    email = models.EmailField(blank=True, default="")
    check_in_info = models.CharField(max_length=120, blank=True, default="")
    wifi_info = models.CharField(max_length=120, blank=True, default="")
    approval_status = models.CharField(
        max_length=20, choices=ApprovalStatus.choices, default=ApprovalStatus.PENDING
    )
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("name",)
        indexes = [
            models.Index(fields=("approval_status", "is_published")),
        ]

    def __str__(self) -> str:
        return self.name


class ResortService(models.Model):
    """Overview, dining, activity, service, or accommodation item for a resort."""

    class Section(models.TextChoices):
        OVERVIEW = "overview", "Overview"
        DINING = "dining", "Dining"
        ACTIVITIES = "activities", "Activities"
        SERVICES = "services", "Services"
        ACCOMMODATION = "accommodation", "Accommodation"

    resort = models.ForeignKey(Resort, on_delete=models.CASCADE, related_name="services")
    section = models.CharField(max_length=20, choices=Section.choices, default=Section.OVERVIEW)
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True, default="")
    icon = models.CharField(max_length=40, blank=True, default="sparkles")
    meta_tags = models.JSONField(default=list, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("section", "sort_order", "id")

    def __str__(self) -> str:
        return f"{self.resort.name} - {self.title}"


class ResortImage(models.Model):
    """Image reference for a resort."""

    resort = models.ForeignKey(Resort, on_delete=models.CASCADE, related_name="images")
    image_url = models.URLField(max_length=500)
    caption = models.CharField(max_length=200, blank=True, default="")
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ("-is_primary", "id")

    def __str__(self) -> str:
        return f"Image for {self.resort.name}"


class ResortQRCode(models.Model):
    """Stable QR code metadata pointing to /r/{resort-slug}."""

    resort = models.OneToOneField(Resort, on_delete=models.CASCADE, related_name="qr_code")
    target_url = models.URLField(max_length=500)
    is_active = models.BooleanField(default=True)
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"QR<{self.resort.slug}> v{self.version}"
