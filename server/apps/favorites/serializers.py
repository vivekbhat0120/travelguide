from rest_framework import serializers

from apps.destinations.models import Destination
from apps.destinations.serializers import DestinationSerializer
from apps.resorts.models import Resort
from apps.resorts.serializers import PublicResortSerializer

from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    destination = DestinationSerializer(read_only=True)
    resort = PublicResortSerializer(read_only=True)
    destination_id = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.filter(is_published=True),
        source="destination",
        write_only=True,
        required=False,
        allow_null=True,
    )
    resort_id = serializers.PrimaryKeyRelatedField(
        queryset=Resort.objects.filter(
            approval_status=Resort.ApprovalStatus.APPROVED, is_published=True
        ),
        source="resort",
        write_only=True,
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Favorite
        fields = ("id", "destination", "resort", "destination_id", "resort_id", "created_at")
        read_only_fields = ("id", "created_at")

    def validate(self, attrs):
        destination = attrs.get("destination")
        resort = attrs.get("resort")
        if bool(destination) == bool(resort):
            raise serializers.ValidationError(
                "Provide exactly one of 'destination_id' or 'resort_id'."
            )

        user = self.context["request"].user
        if destination and Favorite.objects.filter(user=user, destination=destination).exists():
            raise serializers.ValidationError("This destination is already in your favorites.")
        if resort and Favorite.objects.filter(user=user, resort=resort).exists():
            raise serializers.ValidationError("This resort is already in your favorites.")
        return attrs
