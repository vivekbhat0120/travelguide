from django.contrib import admin

from .models import Attraction, Destination, DestinationImage


class AttractionInline(admin.TabularInline):
    model = Attraction
    extra = 1


class DestinationImageInline(admin.TabularInline):
    model = DestinationImage
    extra = 1


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ("name", "district", "state", "budget_level", "visit_minutes", "is_published")
    list_filter = ("is_published", "state", "budget_level", "difficulty", "categories")
    search_fields = ("name", "description", "district", "state")
    prepopulated_fields = {"slug": ("name",)}
    filter_horizontal = ("categories",)
    inlines = [AttractionInline, DestinationImageInline]
