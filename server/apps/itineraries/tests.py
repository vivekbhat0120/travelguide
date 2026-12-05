from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.destinations.models import Destination

User = get_user_model()


class ItineraryAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="traveler@example.com",
            password="a-strong-passphrase-123",
            name="Traveler",
        )
        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="a-strong-passphrase-123",
            name="Other",
        )
        self.dest1 = Destination.objects.create(
            name="Marikamba Temple",
            slug="sirsi-marikamba",
            description="Temple in Sirsi.",
            styles=["culture", "family"],
            visit_minutes=60,
            best_time="Morning",
            latitude="14.769900",
            longitude="74.847200",
            is_published=True,
        )
        self.dest2 = Destination.objects.create(
            name="Katagada Waterfalls",
            slug="katagada",
            description="Quiet waterfall.",
            styles=["nature", "family"],
            visit_minutes=120,
            best_time="Morning",
            latitude="14.802300",
            longitude="74.713400",
            is_published=True,
        )

    def test_guest_can_generate_itinerary_preview(self):
        response = self.client.post(
            reverse("itinerary-generate"),
            {
                "duration": "full",
                "styles": ["nature", "culture"],
                "pace": "balanced",
                "start_lat": 14.7726,
                "start_lng": 74.8451,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["stops"]), 2)
        self.assertGreater(response.data["total_distance_km"], 0)
        self.assertEqual(response.data["total_visit_minutes"], 180)

    def test_authenticated_user_can_save_and_edit_itinerary_and_others_blocked(self):
        self.client.force_authenticate(user=self.user)
        create_res = self.client.post(
            reverse("itinerary-list"),
            {
                "name": "Sirsi Weekend",
                "duration": "two",
                "destination_ids": [self.dest1.id, self.dest2.id],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        itinerary_id = create_res.data["id"]
        self.assertEqual(len(create_res.data["stops"]), 2)

        # Reorder stops
        patch_res = self.client.patch(
            reverse("itinerary-detail", kwargs={"pk": itinerary_id}),
            {"destination_ids": [self.dest2.id, self.dest1.id]},
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["stops"][0]["destination"]["id"], self.dest2.id)

        # Other user cannot access
        self.client.force_authenticate(user=self.other_user)
        forbidden_res = self.client.get(
            reverse("itinerary-detail", kwargs={"pk": itinerary_id})
        )
        self.assertEqual(forbidden_res.status_code, status.HTTP_403_FORBIDDEN)
