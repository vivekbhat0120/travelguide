from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.destinations.serializers import DestinationSerializer

from .serializers import RecommendationRequestSerializer
from .services import recommend_destinations


class RecommendationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RecommendationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        profile = getattr(request.user, "profile", None) if request.user.is_authenticated else None
        styles = data.get("styles", profile.preferred_styles if profile else ["nature", "culture"])
        budget = data.get("budget", profile.budget if profile else "moderate")
        time_of_day = data.get(
            "time_of_day", profile.preferred_time_of_day if profile else "flexible"
        )
        duration = data.get("duration", profile.preferred_duration if profile else "full")

        results = recommend_destinations(
            styles=styles,
            budget=budget,
            time_of_day=time_of_day,
            duration=duration,
            start_lat=data.get("start_lat"),
            start_lng=data.get("start_lng"),
            limit=data.get("limit", 10),
        )

        payload = [
            {
                "destination": DestinationSerializer(item.destination).data,
                "score": item.score,
                "distance_km": item.distance_km,
                "matched_styles": item.matched_styles,
                "reason": item.reason,
            }
            for item in results
        ]
        return Response({"count": len(payload), "results": payload}, status=status.HTTP_200_OK)
