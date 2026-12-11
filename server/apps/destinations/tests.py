from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.categories.models import Category

from .models import Destination

User = get_user_model()


class DestinationAPITests(APITestCase):
    def setUp(self):
        self.waterfalls = Category.objects.create(name="Waterfalls", slug="waterfalls")
        self.temples = Category.objects.create(name="Temples", slug="temples")

        self.falls = Destination.objects.create(
            name="Unchalli Falls",
            slug="unchalli",
            description="Scenic cascade in Uttara Kannada.",
            district="Uttara Kannada",
            styles=["nature", "adventure"],
            visit_minutes=150,
            is_published=True,
        )
        self.falls.categories.add(self.waterfalls)

        self.temple = Destination.objects.create(
            name="Marikamba Temple",
            slug="sirsi-marikamba",
            description="Historic temple in Sirsi.",
            district="Uttara Kannada",
            styles=["culture", "family"],
            visit_minutes=60,
            is_published=True,
        )
        self.temple.categories.add(self.temples)

        self.draft = Destination.objects.create(
            name="Secret Spot",
            slug="secret-spot",
            description="Not published yet.",
            is_published=False,
        )

        self.traveler = User.objects.create_user(
            email="traveler@example.com", password="a-strong-passphrase-123", name="Traveler"
        )
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="a-strong-passphrase-123",
            name="Admin",
            role=User.Role.ADMIN,
        )

    def test_public_lists_only_published_destinations(self):
        response = self.client.get(reverse("destination-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in response.data["results"]]
        self.assertIn("unchalli", slugs)
        self.assertNotIn("secret-spot", slugs)

    def test_filter_by_category_and_search(self):
        response = self.client.get(reverse("destination-list"), {"category": "waterfalls"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["slug"], "unchalli")

        search_res = self.client.get(reverse("destination-list"), {"search": "Marikamba"})
        self.assertEqual(search_res.data["count"], 1)
        self.assertEqual(search_res.data["results"][0]["slug"], "sirsi-marikamba")

    def test_traveler_cannot_create_destination(self):
        self.client.force_authenticate(user=self.traveler)
        response = self.client.post(
            reverse("destination-list"),
            {"name": "Jog Falls", "slug": "jog-falls", "description": "Tall falls"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_destination(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            reverse("destination-list"),
            {
                "name": "Jog Falls",
                "slug": "jog-falls",
                "description": "Tall falls",
                "category_ids": [self.waterfalls.id],
                "styles": ["nature"],
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Destination.objects.get(slug="jog-falls").categories.count(), 1)

    def test_seed_command_populates_initial_data(self):
        call_command("seed_initial_data")
        self.assertGreaterEqual(Category.objects.count(), 10)
        self.assertGreaterEqual(Destination.objects.count(), 9)
