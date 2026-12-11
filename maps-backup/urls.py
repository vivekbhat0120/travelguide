from django.urls import path
from .views import MapsHealthView

urlpatterns = [
    path("health/", MapsHealthView.as_view(), name="maps-health"),
]