
from django.urls import path
from .views import (
    MapsHealthView,
    NearbyPlacesView,
    DestinationsView,
    GenerateRouteView,
)

urlpatterns = [
    path(
        "health/",
        MapsHealthView.as_view(),
        name="maps-health",
    ),
    path(
        "nearby/",
        NearbyPlacesView.as_view(),
        name="nearby-places",
    ),
    path(
        "destinations/",
        DestinationsView.as_view(),
        name="destinations",
    ),
    path(
        "route/",
        GenerateRouteView.as_view(),
        name="generate-route",
    ),
]
