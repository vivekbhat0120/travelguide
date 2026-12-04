from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category

User = get_user_model()


class CategoryAPITests(APITestCase):
    def setUp(self):
        self.active = Category.objects.create(name="Waterfalls", slug="waterfalls", is_active=True)
        self.inactive = Category.objects.create(name="Hidden", slug="hidden", is_active=False)
        self.traveler = User.objects.create_user(
            email="traveler@example.com", password="a-strong-passphrase-123", name="Traveler"
        )
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="a-strong-passphrase-123",
            name="Admin",
            role=User.Role.ADMIN,
        )

    def test_public_lists_only_active_categories(self):
        response = self.client.get(reverse("category-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in response.data]
        self.assertIn("waterfalls", slugs)
        self.assertNotIn("hidden", slugs)

    def test_traveler_cannot_create_category(self):
        self.client.force_authenticate(user=self.traveler)
        response = self.client.post(
            reverse("category-list"),
            {"name": "Beaches", "slug": "beaches"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_category(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            reverse("category-list"),
            {"name": "Beaches", "slug": "beaches"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Category.objects.filter(slug="beaches").exists())
