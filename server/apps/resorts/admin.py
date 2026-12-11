from django.contrib import admin

from .models import Resort, ResortImage, ResortQRCode, ResortService


class ResortServiceInline(admin.TabularInline):
    model = ResortService
    extra = 1


class ResortImageInline(admin.TabularInline):
    model = ResortImage
    extra = 1


@admin.register(Resort)
class ResortAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "owner", "approval_status", "is_published", "updated_at")
    list_filter = ("approval_status", "is_published")
    search_fields = ("name", "slug", "location", "owner__email")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ResortServiceInline, ResortImageInline]


@admin.register(ResortQRCode)
class ResortQRCodeAdmin(admin.ModelAdmin):
    list_display = ("resort", "target_url", "is_active", "version", "updated_at")
    list_filter = ("is_active",)
    search_fields = ("resort__name", "resort__slug", "target_url")
