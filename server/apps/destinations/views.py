from django.db.models import Q
from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny

from apps.accounts.permissions import IsAdmin

from .models import Destination
from .serializers import DestinationSerializer


class StandardPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50


def _is_admin(user) -> bool:
    return bool(user and user.is_authenticated and (user.role == "admin" or user.is_superuser))


class DestinationListCreateView(generics.ListCreateAPIView):
    serializer_class = DestinationSerializer
    pagination_class = StandardPagination

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdmin()]
        return [AllowAny()]

    def get_queryset(self):
        queryset = Destination.objects.prefetch_related("categories", "attractions", "images")
        if not _is_admin(self.request.user):
            queryset = queryset.filter(is_published=True)

        params = self.request.query_params
        search = params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(district__icontains=search)
                | Q(state__icontains=search)
                | Q(area_label__icontains=search)
                | Q(attractions__name__icontains=search)
            ).distinct()

        category = params.get("category", "").strip()
        if category:
            queryset = queryset.filter(categories__slug=category, categories__is_active=True)

        state = params.get("state", "").strip()
        if state:
            queryset = queryset.filter(state__iexact=state)

        district = params.get("district", "").strip()
        if district:
            queryset = queryset.filter(district__iexact=district)

        budget = params.get("budget", "").strip()
        if budget:
            queryset = queryset.filter(budget_level=budget)

        style = params.get("style", "").strip()
        if style:
            # Filter in Python for SQLite + PostgreSQL portability with JSONField lists.
            matching_ids = [
                dest.id for dest in queryset if style in (dest.styles or [])
            ]
            queryset = queryset.filter(id__in=matching_ids)

        ordering = params.get("ordering", "").strip()
        allowed_orderings = {"name", "-name", "visit_minutes", "-visit_minutes", "created_at", "-created_at"}
        if ordering in allowed_orderings:
            queryset = queryset.order_by(ordering)

        return queryset


class DestinationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DestinationSerializer
    lookup_field = "slug"

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdmin()]

    def get_queryset(self):
        queryset = Destination.objects.prefetch_related("categories", "attractions", "images")
        if not _is_admin(self.request.user):
            queryset = queryset.filter(is_published=True)
        return queryset
