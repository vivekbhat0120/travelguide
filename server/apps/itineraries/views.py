from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.destinations.serializers import DestinationSerializer
from apps.recommendations.services import DEFAULT_START_LAT, DEFAULT_START_LNG

from .models import Itinerary, ItineraryStop
from .serializers import ItineraryGenerateSerializer, ItinerarySerializer
from .services import build_stop_dicts, generate_itinerary_plan


class ItineraryGenerateView(APIView):
    """Stateless trip planner preview for guest QR users and travelers."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ItineraryGenerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        plan = generate_itinerary_plan(
            duration=data["duration"],
            start_lat=data.get("start_lat"),
            start_lng=data.get("start_lng"),
            start_label=data["starting_location"],
            styles=data["styles"],
            budget=data["budget"],
            pace=data["pace"],
            time_of_day=data["time_of_day"],
        )

        serialized_stops = [
            {
                "order": stop["order"],
                "day_number": stop["day_number"],
                "destination": DestinationSerializer(stop["destination"]).data,
                "distance_from_prev_km": stop["distance_from_prev_km"],
                "travel_minutes_from_prev": stop["travel_minutes_from_prev"],
                "reason": stop["reason"],
            }
            for stop in plan["stops"]
        ]
        return Response({**plan, "stops": serialized_stops}, status=status.HTTP_200_OK)


def _sync_itinerary_stops(itinerary: Itinerary, destinations: list) -> None:
    start_lat = (
        float(itinerary.start_latitude)
        if itinerary.start_latitude is not None
        else DEFAULT_START_LAT
    )
    start_lng = (
        float(itinerary.start_longitude)
        if itinerary.start_longitude is not None
        else DEFAULT_START_LNG
    )
    stop_dicts, totals = build_stop_dicts(
        destinations,
        duration=itinerary.duration,
        start_lat=start_lat,
        start_lng=start_lng,
    )
    itinerary.stops.all().delete()
    ItineraryStop.objects.bulk_create(
        [
            ItineraryStop(
                itinerary=itinerary,
                destination=stop["destination"],
                order=stop["order"],
                day_number=stop["day_number"],
                distance_from_prev_km=stop["distance_from_prev_km"],
                travel_minutes_from_prev=stop["travel_minutes_from_prev"],
            )
            for stop in stop_dicts
        ]
    )
    itinerary.total_distance_km = totals["total_distance_km"]
    itinerary.total_travel_minutes = totals["total_travel_minutes"]
    itinerary.total_visit_minutes = totals["total_visit_minutes"]
    itinerary.save(
        update_fields=[
            "total_distance_km",
            "total_travel_minutes",
            "total_visit_minutes",
            "updated_at",
        ]
    )


class ItineraryListCreateView(generics.ListCreateAPIView):
    serializer_class = ItinerarySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Itinerary.objects.filter(user=self.request.user).prefetch_related(
            "stops__destination"
        )

    @transaction.atomic
    def perform_create(self, serializer):
        destinations = serializer.validated_data.pop("destination_ids", [])
        itinerary = serializer.save(user=self.request.user)
        if destinations:
            _sync_itinerary_stops(itinerary, destinations)


class ItineraryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ItinerarySerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        itinerary = get_object_or_404(
            Itinerary.objects.prefetch_related("stops__destination"),
            id=self.kwargs["pk"],
        )
        if itinerary.user_id != self.request.user.id:
            raise PermissionDenied("You do not have permission to access this itinerary.")
        return itinerary

    @transaction.atomic
    def perform_update(self, serializer):
        destinations = serializer.validated_data.pop("destination_ids", None)
        itinerary = serializer.save()
        if destinations is not None:
            _sync_itinerary_stops(itinerary, destinations)
