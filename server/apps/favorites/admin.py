from django.contrib import admin

from .models import Favorite


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("user", "destination", "resort", "created_at")
    search_fields = ("user__email", "destination__name", "resort__name")
