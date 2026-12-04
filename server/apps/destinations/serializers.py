from rest_framework import serializers

from apps.accounts.models import TravelerProfile
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer

from .models import Attraction, Destination, DestinationImage


class AttractionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attraction
        fields = ("id", "name", "description", "activity_type", "estimated_minutes")
        read_only_fields = ("id",)


class DestinationImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = DestinationImage
        fields = ("id", "image_url", "caption", "is_primary")
        read_only_fields = ("id",)


class DestinationSerializer(serializers.ModelSerializer):
    categories = CategorySerializer(many=True, read_only=True)
    category_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.all(),
        source="categories",
        write_only=True,
        required=False,
    )
    attractions = AttractionSerializer(many=True, read_only=True)
    images = DestinationImageSerializer(many=True, read_only=True)

    class Meta:
        model = Destination
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "state",
            "district",
            "area_label",
            "latitude",
            "longitude",
            "map_query",
            "categories",
            "category_ids",
            "styles",
            "visit_minutes",
            "best_time",
            "budget_level",
            "difficulty",
            "is_published",
            "attractions",
            "images",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_styles(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("styles must be a list.")
        invalid = [item for item in value if item not in TravelerProfile.VALID_STYLES]
        if invalid:
            raise serializers.ValidationError(
                f"Unsupported style(s): {', '.join(map(str, invalid))}."
            )
        return list(dict.fromkeys(value))
