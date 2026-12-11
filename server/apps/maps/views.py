
from .models import Destination
from .services.places import find_nearby_places
from .services.route import generate_circular_route

from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class MapsHealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "status": "ok",
            "service": "travel-guide-maps"
        })


class NearbyPlacesView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            latitude = float(request.query_params.get("latitude"))
            longitude = float(request.query_params.get("longitude"))
            radius = int(request.query_params.get("radius", 5000))

            if not -90 <= latitude <= 90:
                raise ValueError("Invalid latitude")

            if not -180 <= longitude <= 180:
                raise ValueError("Invalid longitude")

            if not 100 <= radius <= 50000:
                raise ValueError("Invalid radius")

        except (TypeError, ValueError):
            return Response({
                "success": False,
                "error": "Provide valid latitude, longitude and radius."
            }, status=400)

        result = find_nearby_places(latitude, longitude, radius)
        return Response(result)


class DestinationsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        destinations = Destination.objects.all().order_by("name")

        data = [
            {
                "id": place.osm_id,
                "name": place.name,
                "category": place.category,
                "latitude": place.latitude,
                "longitude": place.longitude,
            }
            for place in destinations
        ]

        return Response({
            "success": True,
            "count": len(data),
            "places": data,
        })


class GenerateRouteView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            latitude = float(request.data.get("latitude"))
            longitude = float(request.data.get("longitude"))
            destination_ids = request.data.get("destination_ids", [])

            if not -90 <= latitude <= 90:
                raise ValueError()

            if not -180 <= longitude <= 180:
                raise ValueError()

            if not isinstance(destination_ids, list) or not destination_ids:
                return Response({
                    "success": False,
                    "error": "Select at least one destination."
                }, status=400)

        except (TypeError, ValueError):
            return Response({
                "success": False,
                "error": "Invalid starting location or destination IDs."
            }, status=400)

        destinations = list(
            Destination.objects.filter(osm_id__in=destination_ids)
        )

        if len(destinations) != len(set(destination_ids)):
            return Response({
                "success": False,
                "error": "One or more destinations were not found."
            }, status=404)

        result = generate_circular_route(
            latitude,
            longitude,
            destinations
        )

        return Response(result, status=200 if result["success"] else 502)
