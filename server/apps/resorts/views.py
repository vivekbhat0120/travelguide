from django.db import transaction
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin, IsResortOwner

from .models import Resort, ResortService
from .serializers import (
    AdminResortSerializer,
    OwnerResortSerializer,
    PublicResortSerializer,
    ResortApprovalSerializer,
    ResortQRCodeSerializer,
    ResortServiceSerializer,
)
from .services import ensure_resort_qr, render_qr_bytes


class ResortPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50


def _get_owned_resort(user, slug: str) -> Resort:
    resort = get_object_or_404(Resort, slug=slug)
    if resort.owner_id != user.id and not (user.role == "admin" or user.is_superuser):
        raise PermissionDenied("You do not have permission to manage this resort.")
    return resort


class PublicResortListView(generics.ListAPIView):
    serializer_class = PublicResortSerializer
    permission_classes = [AllowAny]
    pagination_class = ResortPagination

    def get_queryset(self):
        queryset = (
            Resort.objects.filter(
                approval_status=Resort.ApprovalStatus.APPROVED,
                is_published=True,
            )
            .prefetch_related("services", "images")
            .order_by("name")
        )
        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(tagline__icontains=search)
                | Q(location__icontains=search)
            )
        location = self.request.query_params.get("location", "").strip()
        if location:
            queryset = queryset.filter(location__icontains=location)
        return queryset


class PublicResortDetailView(generics.RetrieveAPIView):
    serializer_class = PublicResortSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Resort.objects.filter(
            approval_status=Resort.ApprovalStatus.APPROVED,
            is_published=True,
        ).prefetch_related("services", "images")


class OwnerResortListCreateView(generics.ListCreateAPIView):
    serializer_class = OwnerResortSerializer
    permission_classes = [IsResortOwner]

    def get_queryset(self):
        return Resort.objects.filter(owner=self.request.user).prefetch_related(
            "services", "images"
        )

    def perform_create(self, serializer):
        serializer.save(
            owner=self.request.user,
            approval_status=Resort.ApprovalStatus.PENDING,
            is_published=False,
        )


class OwnerResortDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = OwnerResortSerializer
    permission_classes = [IsResortOwner]
    lookup_field = "slug"

    def get_object(self):
        return _get_owned_resort(self.request.user, self.kwargs["slug"])


class OwnerResortServiceListCreateView(generics.ListCreateAPIView):
    serializer_class = ResortServiceSerializer
    permission_classes = [IsResortOwner]

    def get_queryset(self):
        resort = _get_owned_resort(self.request.user, self.kwargs["slug"])
        return resort.services.all()

    def perform_create(self, serializer):
        resort = _get_owned_resort(self.request.user, self.kwargs["slug"])
        serializer.save(resort=resort)


class OwnerResortServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ResortServiceSerializer
    permission_classes = [IsResortOwner]

    def get_object(self):
        resort = _get_owned_resort(self.request.user, self.kwargs["slug"])
        return get_object_or_404(ResortService, id=self.kwargs["service_id"], resort=resort)


class OwnerResortQRDetailView(APIView):
    permission_classes = [IsResortOwner]

    def get(self, request, slug):
        resort = _get_owned_resort(request.user, slug)
        if not hasattr(resort, "qr_code"):
            return Response(
                {"detail": "QR code is generated once the resort is approved."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(ResortQRCodeSerializer(resort.qr_code).data)


class OwnerResortQRDownloadView(APIView):
    permission_classes = [IsResortOwner]

    def get(self, request, slug):
        resort = _get_owned_resort(request.user, slug)
        if not hasattr(resort, "qr_code") or not resort.qr_code.is_active:
            return Response(
                {"detail": "No active QR code is available for this resort."},
                status=status.HTTP_404_NOT_FOUND,
            )
        fmt = request.query_params.get("file_format", "png").lower()
        if fmt not in {"png", "svg"}:
            return Response(
                {"detail": "Supported formats are 'png' and 'svg'."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        payload, content_type = render_qr_bytes(resort.qr_code.target_url, fmt=fmt)
        response = HttpResponse(payload, content_type=content_type)
        response["Content-Disposition"] = f'attachment; filename="{resort.slug}-qr.{fmt}"'
        return response


class AdminResortListView(generics.ListAPIView):
    serializer_class = AdminResortSerializer
    permission_classes = [IsAdmin]
    pagination_class = ResortPagination

    def get_queryset(self):
        queryset = Resort.objects.select_related("owner", "qr_code").prefetch_related(
            "services", "images"
        )
        approval_status = self.request.query_params.get("approval_status", "").strip()
        if approval_status:
            queryset = queryset.filter(approval_status=approval_status)
        return queryset


class AdminResortApprovalView(APIView):
    permission_classes = [IsAdmin]

    @transaction.atomic
    def post(self, request, slug):
        resort = get_object_or_404(Resort, slug=slug)
        serializer = ResortApprovalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        next_status = serializer.validated_data["approval_status"]
        resort.approval_status = next_status
        if "is_published" in serializer.validated_data:
            resort.is_published = serializer.validated_data["is_published"]
        elif next_status == Resort.ApprovalStatus.APPROVED:
            resort.is_published = True
        elif next_status in {Resort.ApprovalStatus.REJECTED, Resort.ApprovalStatus.SUSPENDED}:
            resort.is_published = False
        resort.save()

        if next_status == Resort.ApprovalStatus.APPROVED:
            ensure_resort_qr(resort)

        return Response(AdminResortSerializer(resort).data, status=status.HTTP_200_OK)


class AdminResortQRRegenerateView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, slug):
        resort = get_object_or_404(Resort, slug=slug)
        qr = ensure_resort_qr(resort, regenerate=True)
        return Response(ResortQRCodeSerializer(qr).data, status=status.HTTP_200_OK)


class AdminResortQRDeactivateView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, slug):
        resort = get_object_or_404(Resort, slug=slug)
        if not hasattr(resort, "qr_code"):
            return Response({"detail": "QR code does not exist."}, status=status.HTTP_404_NOT_FOUND)
        resort.qr_code.is_active = False
        resort.qr_code.save(update_fields=["is_active", "updated_at"])
        return Response(ResortQRCodeSerializer(resort.qr_code).data, status=status.HTTP_200_OK)


class AdminResortQRDownloadView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request, slug):
        resort = get_object_or_404(Resort, slug=slug)
        qr = ensure_resort_qr(resort)
        fmt = request.query_params.get("file_format", "png").lower()
        if fmt not in {"png", "svg"}:
            return Response(
                {"detail": "Supported formats are 'png' and 'svg'."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        payload, content_type = render_qr_bytes(qr.target_url, fmt=fmt)
        response = HttpResponse(payload, content_type=content_type)
        response["Content-Disposition"] = f'attachment; filename="{resort.slug}-qr.{fmt}"'
        return response
