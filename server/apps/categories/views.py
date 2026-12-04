from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import AllowAny

from apps.accounts.permissions import IsAdmin

from .models import Category
from .serializers import CategorySerializer


class CategoryListCreateView(generics.ListCreateAPIView):
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdmin()]
        return [AllowAny()]

    def get_queryset(self):
        queryset = Category.objects.all()
        user = self.request.user
        if not (user and user.is_authenticated and (user.role == "admin" or user.is_superuser)):
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        return queryset


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CategorySerializer
    lookup_field = "slug"

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAdmin()]

    def get_queryset(self):
        queryset = Category.objects.all()
        user = self.request.user
        if not (user and user.is_authenticated and (user.role == "admin" or user.is_superuser)):
            queryset = queryset.filter(is_active=True)
        return queryset
