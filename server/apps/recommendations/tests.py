from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.destinations.models import Destination


class RecommendationAPITests(APITestCase):
    def setUp(self):
        self.nature_spot = Destination.objects.create(
            name="Unchalli Falls",
            slug="unchalli",
            description="Waterfall in Uttara Kannada.",
            styles=["nature", "adventure"],
            budget_level="light",
            best_time="Morning",
            latitude="14.409400",
            longitude="74.747500",
            is_published=True,
        )
        self.comfort_spot = Destination.objects.create(
            name="Luxury Island",
            slug="luxury-island",
            description="High budget destination.",
            styles=["relax"],
            budget_level="comfort",
            best_time="Afternoon",
            latitude="14.500000",
            longitude="74.500000",
            is_published=True,
        )
        self.unpublished = Destination.objects.create(
            name="Hidden Falls",
            slug="hidden-falls",
            description="Draft destination.",
            styles=["nature"],
            is_published=False,
        )

    def test_recommendations_filter_budget_and_rank_by_style_with_reason(self):
        response = self.client.post(
            reverse("recommendations"),
            {
                "styles": ["nature", "adventure"],
                "budget": "light",
                "time_of_day": "morning",
                "duration": "two",
                "start_lat": 14.7726,
                "start_lng": 74.8451,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        first = response.data["results"][0]
        self.assertEqual(first["destination"]["slug"], "unchalli")
        self.assertIn("nature", first["reason"])
        self.assertIsNotNone(first["distance_km"])
