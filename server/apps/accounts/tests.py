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

    def test_me_patch_updates_name_but_cannot_change_role(self):
        user = User.objects.create_user(
            email="traveler2@example.com",
            password="a-strong-passphrase-123",
            name="Old Name",
        )
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            reverse("me"),
            {"name": "New Name", "role": "admin"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.name, "New Name")
        self.assertEqual(user.role, User.Role.TRAVELER)


class AuthSessionTests(APITestCase):
    def setUp(self):
        self.password = "a-strong-passphrase-123"
        self.user = User.objects.create_user(
            email="login@example.com",
            password=self.password,
            name="Login User",
        )

    def test_login_with_valid_credentials_creates_session(self):
        response = self.client.post(
            reverse("login"),
            {"email": "login@example.com", "password": self.password},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], "login@example.com")

        me_response = self.client.get(reverse("me"))
        self.assertEqual(me_response.status_code, status.HTTP_200_OK)

    def test_login_with_invalid_password_fails(self):
        response = self.client.post(
            reverse("login"),
            {"email": "login@example.com", "password": "wrong-password"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_logout_clears_session(self):
        self.client.login(email="login@example.com", password=self.password)

        response = self.client.post(reverse("logout"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        me_response = self.client.get(reverse("me"))
        self.assertEqual(me_response.status_code, status.HTTP_403_FORBIDDEN)


class PreferencesTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="prefs@example.com",
            password="a-strong-passphrase-123",
            name="Prefs User",
        )

    def test_preferences_requires_authentication(self):
        response = self.client.get(reverse("my-preferences"))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_get_and_update_preferences(self):
        self.client.force_authenticate(user=self.user)

        get_res = self.client.get(reverse("my-preferences"))
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)
        self.assertEqual(get_res.data["budget"], "moderate")

        patch_res = self.client.patch(
            reverse("my-preferences"),
            {
                "travel_group": "family",
                "preferred_styles": ["nature", "culture", "nature"],
                "budget": "comfort",
                "pace": "relaxed",
                "preferred_duration": "two",
                "starting_location": "Sirsi",
            },
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["travel_group"], "family")
        self.assertEqual(patch_res.data["preferred_styles"], ["nature", "culture"])
        self.assertEqual(patch_res.data["starting_location"], "Sirsi")

    def test_invalid_style_is_rejected(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse("my-preferences"),
            {"preferred_styles": ["not-a-valid-style"]},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
