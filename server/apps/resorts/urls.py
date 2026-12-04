from django.urls import path

from .views import (
    AdminResortApprovalView,
    AdminResortListView,
    AdminResortQRDeactivateView,
    AdminResortQRDownloadView,
    AdminResortQRRegenerateView,
    OwnerResortDetailView,
    OwnerResortListCreateView,
    OwnerResortQRDetailView,
    OwnerResortQRDownloadView,
    OwnerResortServiceDetailView,
    OwnerResortServiceListCreateView,
    PublicResortDetailView,
    PublicResortListView,
)

urlpatterns = [
    path("resorts/", PublicResortListView.as_view(), name="resort-list"),
    path("resorts/<slug:slug>/", PublicResortDetailView.as_view(), name="resort-detail"),
    path("owner/resorts/", OwnerResortListCreateView.as_view(), name="owner-resort-list"),
    path("owner/resorts/<slug:slug>/", OwnerResortDetailView.as_view(), name="owner-resort-detail"),
    path(
        "owner/resorts/<slug:slug>/services/",
        OwnerResortServiceListCreateView.as_view(),
        name="owner-resort-service-list",
    ),
    path(
        "owner/resorts/<slug:slug>/services/<int:service_id>/",
        OwnerResortServiceDetailView.as_view(),
        name="owner-resort-service-detail",
    ),
    path("owner/resorts/<slug:slug>/qr/", OwnerResortQRDetailView.as_view(), name="owner-resort-qr"),
    path(
        "owner/resorts/<slug:slug>/qr/download/",
        OwnerResortQRDownloadView.as_view(),
        name="owner-resort-qr-download",
    ),
    path("admin/resorts/", AdminResortListView.as_view(), name="admin-resort-list"),
    path(
        "admin/resorts/<slug:slug>/approval/",
        AdminResortApprovalView.as_view(),
        name="admin-resort-approval",
    ),
    path(
        "admin/resorts/<slug:slug>/qr/regenerate/",
        AdminResortQRRegenerateView.as_view(),
        name="admin-resort-qr-regenerate",
    ),
    path(
        "admin/resorts/<slug:slug>/qr/deactivate/",
        AdminResortQRDeactivateView.as_view(),
        name="admin-resort-qr-deactivate",
    ),
    path(
        "admin/resorts/<slug:slug>/qr/download/",
        AdminResortQRDownloadView.as_view(),
        name="admin-resort-qr-download",
    ),
]
