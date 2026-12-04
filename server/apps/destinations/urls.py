from django.urls import path

from .views import DestinationDetailView, DestinationListCreateView

urlpatterns = [
    path("destinations/", DestinationListCreateView.as_view(), name="destination-list"),
    path("destinations/<slug:slug>/", DestinationDetailView.as_view(), name="destination-detail"),
]
