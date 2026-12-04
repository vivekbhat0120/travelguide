from django.db.models import Q
from rest_framework import generics, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer
from apps.resorts.models import Resort
from apps.resorts.serializers import PublicResortSerializer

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


class GlobalSearchView(APIView):
    """Unified search across categories, published destinations, and approved resorts."""

    permission_classes = [AllowAny]

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        category = request.query_params.get("category", "").strip()
        location = request.query_params.get("location", "").strip()

        categories = Category.objects.filter(is_active=True)
        destinations = Destination.objects.filter(is_published=True).prefetch_related(
            "categories", "attractions", "images"
        )
        resorts = Resort.objects.filter(
            approval_status=Resort.ApprovalStatus.APPROVED,
            is_published=True,
        ).prefetch_related("services", "images")

        if query:
            categories = categories.filter(
                Q(name__icontains=query) | Q(description__icontains=query)
            )
            destinations = destinations.filter(
                Q(name__icontains=query)
                | Q(description__icontains=query)
                | Q(district__icontains=query)
                | Q(state__icontains=query)
                | Q(attractions__name__icontains=query)
            ).distinct()
            resorts = resorts.filter(
                Q(name__icontains=query)
                | Q(tagline__icontains=query)
                | Q(location__icontains=query)
                | Q(services__title__icontains=query)
            ).distinct()

        if category:
            destinations = destinations.filter(
                categories__slug=category, categories__is_active=True
            )
        if location:
            destinations = destinations.filter(
                Q(district__icontains=location)
                | Q(state__icontains=location)
                | Q(area_label__icontains=location)
            )
            resorts = resorts.filter(location__icontains=location)

        return Response(
            {
                "query": query,
                "categories": CategorySerializer(categories[:10], many=True).data,
                "destinations": DestinationSerializer(destinations[:15], many=True).data,
                "resorts": PublicResortSerializer(resorts[:15], many=True).data,
            },
            status=status.HTTP_200_OK,
        )
