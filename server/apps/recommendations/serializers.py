from rest_framework import serializers

from apps.accounts.models import TravelerProfile


class RecommendationRequestSerializer(serializers.Serializer):
    styles = serializers.ListField(
        child=serializers.ChoiceField(choices=TravelerProfile.VALID_STYLES),
        required=False,
    )
    budget = serializers.ChoiceField(
        choices=TravelerProfile.Budget.choices, required=False
    )
    time_of_day = serializers.ChoiceField(
        choices=TravelerProfile.TimeOfDay.choices, required=False
    )
    duration = serializers.ChoiceField(
        choices=TravelerProfile.Duration.choices, required=False
    )
    start_lat = serializers.FloatField(required=False, allow_null=True)
    start_lng = serializers.FloatField(required=False, allow_null=True)
    limit = serializers.IntegerField(required=False, min_value=1, max_value=30, default=10)
