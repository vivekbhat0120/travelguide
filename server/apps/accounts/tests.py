from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class RegistrationTests(APITestCase):
    def test_register_creates_traveler_with_hashed_password(self):
        response = self.client.post(
            reverse("register"),
            {
                "name": "Asha Rao",
                "email": "asha@example.com",
                "password": "a-strong-passphrase-123",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="asha@example.com")
        self.assertEqual(user.role, User.Role.TRAVELER)
        self.assertNotEqual(user.password, "a-strong-passphrase-123")
        self.assertTrue(user.check_password("a-strong-passphrase-123"))

    def test_client_supplied_role_is_ignored(self):
        response = self.client.post(
            reverse("register"),
            {
                "name": "Ravi",
                "email": "ravi@example.com",
                "password": "a-strong-passphrase-123",
                "role": "admin",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.get(email="ravi@example.com").role, User.Role.TRAVELER)


class CurrentUserTests(APITestCase):
    def test_me_requires_authentication(self):
        response = self.client.get(reverse("me"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_me_returns_authenticated_user(self):
        user = User.objects.create_user(
            email="traveler@example.com",
            password="a-strong-passphrase-123",
            name="Traveler",
        )
        self.client.force_authenticate(user=user)

        response = self.client.get(reverse("me"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], user.email)
        self.assertEqual(response.data["role"], User.Role.TRAVELER)
