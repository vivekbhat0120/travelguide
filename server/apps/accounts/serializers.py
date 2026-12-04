from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import TravelerProfile, User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ("id", "name", "email", "password")
        read_only_fields = ("id",)

    def create(self, validated_data):
        # Roles are never accepted from the client. Resort owner approval and
        # administrator accounts are handled separately on the backend.
        return User.objects.create_user(role=User.Role.TRAVELER, **validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")
        request = self.context.get("request")

        user = authenticate(request=request, username=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        attrs["user"] = user
        return attrs


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "name", "email", "role", "date_joined")
        read_only_fields = ("id", "email", "role", "date_joined")


class TravelerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = TravelerProfile
        fields = (
            "travel_group",
            "preferred_styles",
            "budget",
            "pace",
            "preferred_time_of_day",
            "preferred_duration",
            "starting_location",
            "updated_at",
        )
        read_only_fields = ("updated_at",)

    def validate_preferred_styles(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("preferred_styles must be a list of style IDs.")
        invalid = [item for item in value if item not in TravelerProfile.VALID_STYLES]
        if invalid:
            raise serializers.ValidationError(
                f"Unsupported style(s): {', '.join(map(str, invalid))}."
            )
        # Preserve order while removing duplicates.
        return list(dict.fromkeys(value))
