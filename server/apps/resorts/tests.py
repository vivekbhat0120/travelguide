from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Resort

User = get_user_model()


class ResortAndQRTests(APITestCase):
    def setUp(self):
        self.traveler = User.objects.create_user(
            email="traveler@example.com",
            password="a-strong-passphrase-123",
            name="Traveler",
            role=User.Role.TRAVELER,
        )
        self.owner_a = User.objects.create_user(
            email="ownera@example.com",
            password="a-strong-passphrase-123",
            name="Owner A",
            role=User.Role.OWNER,
        )
        self.owner_b = User.objects.create_user(
            email="ownerb@example.com",
            password="a-strong-passphrase-123",
            name="Owner B",
            role=User.Role.OWNER,
        )
        self.admin = User.objects.create_user(
            email="admin@example.com",
            password="a-strong-passphrase-123",
            name="Admin",
            role=User.Role.ADMIN,
        )

        self.approved_resort = Resort.objects.create(
            owner=self.owner_a,
            name="Sirsi Forest Retreat",
            slug="sirsi-retreat",
            location="Sirsi, Uttara Kannada",
            approval_status=Resort.ApprovalStatus.APPROVED,
            is_published=True,
        )
        self.pending_resort = Resort.objects.create(
            owner=self.owner_b,
            name="Pending Hills",
            slug="pending-hills",
            location="Yellapur",
            approval_status=Resort.ApprovalStatus.PENDING,
            is_published=False,
        )

    def test_public_only_sees_approved_published_resorts(self):
        response = self.client.get(reverse("resort-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in response.data["results"]]
        self.assertIn("sirsi-retreat", slugs)
        self.assertNotIn("pending-hills", slugs)

        pending_detail = self.client.get(
            reverse("resort-detail", kwargs={"slug": "pending-hills"})
        )
        self.assertEqual(pending_detail.status_code, status.HTTP_404_NOT_FOUND)

    def test_owner_submission_starts_pending_and_cannot_edit_other_owner(self):
        self.client.force_authenticate(user=self.owner_a)
        create_res = self.client.post(
            reverse("owner-resort-list"),
            {
                "name": "Green Valley",
                "slug": "green-valley",
                "location": "Sirsi",
                "approval_status": "approved",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.data["approval_status"], Resort.ApprovalStatus.PENDING)
        self.assertFalse(create_res.data["is_published"])

        # Owner A cannot edit Owner B's resort
        forbidden_res = self.client.patch(
            reverse("owner-resort-detail", kwargs={"slug": "pending-hills"}),
            {"tagline": "Hacked"},
            format="json",
        )
        self.assertEqual(forbidden_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_owner_can_manage_own_services(self):
        self.client.force_authenticate(user=self.owner_a)
        svc_res = self.client.post(
            reverse("owner-resort-service-list", kwargs={"slug": "sirsi-retreat"}),
            {
                "section": "dining",
                "title": "Breakfast",
                "description": "South Indian breakfast",
                "meta_tags": ["7:00 - 10:00 AM"],
            },
            format="json",
        )
        self.assertEqual(svc_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(self.approved_resort.services.count(), 1)

    def test_traveler_cannot_access_owner_or_admin_endpoints(self):
        self.client.force_authenticate(user=self.traveler)
        self.assertEqual(
            self.client.get(reverse("owner-resort-list")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(reverse("admin-resort-list")).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_admin_approval_creates_qr_and_supports_png_svg_regenerate_deactivate(self):
        self.client.force_authenticate(user=self.admin)

        approve_res = self.client.post(
            reverse("admin-resort-approval", kwargs={"slug": "pending-hills"}),
            {"approval_status": "approved"},
            format="json",
        )
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.assertTrue(approve_res.data["is_published"])
        self.assertEqual(
            approve_res.data["qr_code"]["target_url"],
            "http://localhost:5173/r/pending-hills",
        )

        png_res = self.client.get(
            reverse("admin-resort-qr-download", kwargs={"slug": "pending-hills"}),
            {"file_format": "png"},
        )
        self.assertEqual(png_res.status_code, status.HTTP_200_OK)
        self.assertEqual(png_res["Content-Type"], "image/png")
        self.assertTrue(png_res.content.startswith(b"\x89PNG"))

        svg_res = self.client.get(
            reverse("admin-resort-qr-download", kwargs={"slug": "pending-hills"}),
            {"file_format": "svg"},
        )
        self.assertEqual(svg_res.status_code, status.HTTP_200_OK)
        self.assertEqual(svg_res["Content-Type"], "image/svg+xml")
        self.assertIn(b"<svg", svg_res.content)

        regen_res = self.client.post(
            reverse("admin-resort-qr-regenerate", kwargs={"slug": "pending-hills"})
        )
        self.assertEqual(regen_res.status_code, status.HTTP_200_OK)
        self.assertEqual(regen_res.data["version"], 2)

        deact_res = self.client.post(
            reverse("admin-resort-qr-deactivate", kwargs={"slug": "pending-hills"})
        )
        self.assertEqual(deact_res.status_code, status.HTTP_200_OK)
        self.assertFalse(deact_res.data["is_active"])
