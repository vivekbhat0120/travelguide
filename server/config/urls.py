from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.destinations.views import GlobalSearchView


class HealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "service": "travel-guide-api"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path(
        "api/v1/",
        include(
            [
                path("health/", HealthView.as_view(), name="health"),
                path("search/", GlobalSearchView.as_view(), name="global-search"),
                path("schema/", SpectacularAPIView.as_view(), name="schema"),
                path(
                    "docs/",
                    SpectacularSwaggerView.as_view(url_name="schema"),
                    name="swagger-ui",
                ),
                path("", include("apps.accounts.urls")),
                path("", include("apps.categories.urls")),
                path("", include("apps.destinations.urls")),
                path("", include("apps.resorts.urls")),
                path("", include("apps.recommendations.urls")),
                path("", include("apps.itineraries.urls")),
                path("", include("apps.favorites.urls")),
            ]
        ),
    ),
]
