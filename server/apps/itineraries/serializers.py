from rest_framework import serializers

from apps.accounts.models import TravelerProfile
from apps.destinations.models import Destination
from apps.destinations.serializers import DestinationSerializer

from .models import Itinerary, ItineraryStop


class ItineraryGenerateSerializer(serializers.Serializer):
    duration = serializers.ChoiceField(
        choices=TravelerProfile.Duration.choices, default="full"
    )
    starting_location = serializers.CharField(
        max_length=150, required=False, default="Sirsi, Uttara Kannada"
    )
    start_lat = serializers.FloatField(required=False, allow_null=True)
    start_lng = serializers.FloatField(required=False, allow_null=True)
    styles = serializers.ListField(
        child=serializers.ChoiceField(choices=TravelerProfile.VALID_STYLES),
        required=False,
        default=list,
    )
    budget = serializers.ChoiceField(
        choices=TravelerProfile.Budget.choices, default="moderate"
    )
    pace = serializers.ChoiceField(choices=TravelerProfile.Pace.choices, default="balanced")
    time_of_day = serializers.ChoiceField(
        choices=TravelerProfile.TimeOfDay.choices, default="flexible"
    )


class ItineraryStopSerializer(serializers.ModelSerializer):
    destination = DestinationSerializer(read_only=True)

    class Meta:
        model = ItineraryStop
        fields = (
            "id",
            "order",
            "day_number",
            "destination",
            "distance_from_prev_km",
            "travel_minutes_from_prev",
            "notes",
        )


class ItinerarySerializer(serializers.ModelSerializer):
    stops = ItineraryStopSerializer(many=True, read_only=True)
    destination_ids = serializers.ListField(
        child=serializers.PrimaryKeyRelatedField(queryset=Destination.objects.filter(is_published=True)),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Itinerary
        fields = (
            "id",
            "name",
            "starting_location",
            "start_latitude",
            "start_longitude",
            "duration",
            "budget",
            "preferences_snapshot",
            "total_distance_km",
            "total_travel_minutes",
            "total_visit_minutes",
            "stops",
            "destination_ids",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "total_distance_km",
            "total_travel_minutes",
            "total_visit_minutes",
            "created_at",
            "updated_at",
        )
