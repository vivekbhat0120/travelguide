from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.categories.models import Category
from apps.destinations.models import Destination
from apps.resorts.models import Resort

User = get_user_model()


class FavoritesSearchAndDocsTests(APITestCase):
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
        self.owner = User.objects.create_user(
            email="owner@example.com",
            password="a-strong-passphrase-123",
            name="Owner",
            role=User.Role.OWNER,
        )
        self.category = Category.objects.create(name="Waterfalls", slug="waterfalls")
        self.dest = Destination.objects.create(
            name="Unchalli Falls",
            slug="unchalli",
            description="Scenic cascade in Sirsi.",
            district="Uttara Kannada",
            is_published=True,
        )
        self.dest.categories.add(self.category)
        self.resort = Resort.objects.create(
            owner=self.owner,
            name="Sirsi Forest Retreat",
            slug="sirsi-retreat",
            location="Sirsi, Uttara Kannada",
            approval_status=Resort.ApprovalStatus.APPROVED,
            is_published=True,
        )
        self.pending_resort = Resort.objects.create(
            owner=self.owner,
            name="Sirsi Hidden Camp",
            slug="sirsi-hidden",
            location="Sirsi",
            approval_status=Resort.ApprovalStatus.PENDING,
            is_published=False,
        )

    def test_favorites_crud_and_permissions(self):
        self.assertEqual(
            self.client.get(reverse("favorite-list")).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.client.force_authenticate(user=self.user)
        # Reject neither/both
        self.assertEqual(
            self.client.post(reverse("favorite-list"), {}, format="json").status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        add_dest = self.client.post(
            reverse("favorite-list"),
            {"destination_id": self.dest.id},
            format="json",
        )
        self.assertEqual(add_dest.status_code, status.HTTP_201_CREATED)
        fav_id = add_dest.data["id"]

        # Reject duplicate
        dup = self.client.post(
            reverse("favorite-list"),
            {"destination_id": self.dest.id},
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        # Add resort favorite
        add_resort = self.client.post(
            reverse("favorite-list"),
            {"resort_id": self.resort.id},
            format="json",
        )
        self.assertEqual(add_resort.status_code, status.HTTP_201_CREATED)

        # Other user cannot delete
        self.client.force_authenticate(user=self.other_user)
        self.assertEqual(
            self.client.delete(reverse("favorite-detail", kwargs={"pk": fav_id})).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Owner user can delete
        self.client.force_authenticate(user=self.user)
        self.assertEqual(
            self.client.delete(reverse("favorite-detail", kwargs={"pk": fav_id})).status_code,
            status.HTTP_204_NO_CONTENT,
        )

    def test_global_search_returns_published_and_approved_only(self):
        response = self.client.get(reverse("global-search"), {"q": "Sirsi"})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        dest_slugs = [d["slug"] for d in response.data["destinations"]]
        resort_slugs = [r["slug"] for r in response.data["resorts"]]
        self.assertIn("unchalli", dest_slugs)
        self.assertIn("sirsi-retreat", resort_slugs)
        self.assertNotIn("sirsi-hidden", resort_slugs)

    def test_openapi_schema_and_swagger_ui_load(self):
        schema_res = self.client.get(reverse("schema"))
        self.assertEqual(schema_res.status_code, status.HTTP_200_OK)
        docs_res = self.client.get(reverse("swagger-ui"))
        self.assertEqual(docs_res.status_code, status.HTTP_200_OK)
