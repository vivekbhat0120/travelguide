from django.contrib import admin

from .models import Itinerary, ItineraryStop


class ItineraryStopInline(admin.TabularInline):
    model = ItineraryStop
    extra = 0


@admin.register(Itinerary)
class ItineraryAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "duration", "budget", "total_distance_km", "updated_at")
    list_filter = ("duration", "budget")
    search_fields = ("name", "user__email", "starting_location")
    inlines = [ItineraryStopInline]
