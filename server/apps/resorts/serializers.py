from rest_framework import serializers

from .models import Resort, ResortImage, ResortQRCode, ResortService


class ResortServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResortService
        fields = (
            "id",
            "section",
            "title",
            "description",
            "icon",
            "meta_tags",
            "price",
            "sort_order",
            "is_active",
        )
        read_only_fields = ("id",)


class ResortImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResortImage
        fields = ("id", "image_url", "caption", "is_primary")
        read_only_fields = ("id",)


class ResortQRCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResortQRCode
        fields = ("target_url", "is_active", "version", "updated_at")
        read_only_fields = fields


class PublicResortSerializer(serializers.ModelSerializer):
    services = ResortServiceSerializer(many=True, read_only=True)
    images = ResortImageSerializer(many=True, read_only=True)

    class Meta:
        model = Resort
        fields = (
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "location",
            "latitude",
            "longitude",
            "map_query",
            "phone",
            "email",
            "check_in_info",
            "wifi_info",
            "services",
            "images",
            "updated_at",
        )


class OwnerResortSerializer(serializers.ModelSerializer):
    services = ResortServiceSerializer(many=True, read_only=True)
    images = ResortImageSerializer(many=True, read_only=True)
    qr_code = ResortQRCodeSerializer(read_only=True)

    class Meta:
        model = Resort
        fields = (
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "location",
            "latitude",
            "longitude",
            "map_query",
            "phone",
            "email",
            "check_in_info",
            "wifi_info",
            "approval_status",
            "is_published",
            "services",
            "images",
            "qr_code",
            "created_at",
            "updated_at",
        )
        # Owners cannot self-approve; admin handles approval_status.
        read_only_fields = ("id", "approval_status", "qr_code", "created_at", "updated_at")


class AdminResortSerializer(OwnerResortSerializer):
    owner_email = serializers.EmailField(source="owner.email", read_only=True)

    class Meta(OwnerResortSerializer.Meta):
        fields = OwnerResortSerializer.Meta.fields + ("owner", "owner_email")
        read_only_fields = ("id", "qr_code", "created_at", "updated_at", "owner_email")


class ResortApprovalSerializer(serializers.Serializer):
    approval_status = serializers.ChoiceField(choices=Resort.ApprovalStatus.choices)
    is_published = serializers.BooleanField(required=False)
