from django.urls import path

from .views import ItineraryDetailView, ItineraryGenerateView, ItineraryListCreateView

urlpatterns = [
    path("itineraries/generate/", ItineraryGenerateView.as_view(), name="itinerary-generate"),
    path("itineraries/", ItineraryListCreateView.as_view(), name="itinerary-list"),
    path("itineraries/<int:pk>/", ItineraryDetailView.as_view(), name="itinerary-detail"),
]
