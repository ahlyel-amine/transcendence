from typing import Any, Dict
from django.core.exceptions import ValidationError
from django.urls import reverse
from profiles.models import Profile, User
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from django.test import TestCase

class UsersManagersTests(TestCase):

    def test_create_user(self):
        user = User.objects.create_user(email="normal@user.com", username="usertest", password="foo")
        self.assertEqual(user.email, "normal@user.com")
        self.assertFalse(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
        
    def test_create_superuser(self):
        try:
            admin_user = User.objects.create_superuser(email="super@user.com", password="foo")
        except ValidationError as e:
            self.assertEqual(e.message, "Display name cannot be empty")
        admin_user = User.objects.create_superuser(email="super1@user.com",username='usertest', password="foo")
        
        self.assertEqual(admin_user.email, "super1@user.com")
        self.assertTrue(admin_user.is_active)
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(admin_user.is_superuser)


class ProfileTestCase(APITestCase):
    def setUp(self) -> None:
        self.user = User.objects.create_user(
            email="user@test.me",
            username="testUser",
            password="testUser123",
            is_active=True,
        )
        self.user.is_active = True
        self.profile = Profile.objects.get(user=self.user)
        self.set_jwt_cookies()

    def set_jwt_cookies(self):
        refresh = RefreshToken.for_user(self.user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)
        self.client.cookies["access_token"] = access_token
        self.client.cookies["refresh"] = refresh_token

    def test_list_profiles(self) -> None:
        url = reverse("profiles")

        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)

    def test_profile_get(self) -> None:
        response = self.client.get("/api/profile/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data,
            {
                "user": self.profile.id,
                "display_name": self.profile.display_name,
                "avatar": "/default.jpg",
                "xp": 0,
                "level": 1,
                "rank": "Unranked",
                "xp_progress": 0.0,
                "xp_to_next_level": 100,
            },
        )

    def test_profile_put(self) -> None:
        data: Dict[str, Any] = {"display_name": "New Name"}
        url = reverse("profile")
        response = self.client.put(url, data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data,
            {
                "user": self.profile.id,
                "display_name": "New Name",
                "avatar": "/default.jpg",
                "xp": 0,
                "level": 1,
                "rank": "Unranked",
                "xp_progress": 0.0,
                "xp_to_next_level": 100,
            },
        )
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.display_name, "New Name")

    def test_profile_update_invalid(self) -> None:
        data: Dict[str, Any] = {"display_name": ""}
        url = reverse("profile")
        response = self.client.put(url, data)
        self.assertEqual(response.status_code, 400)

    def test_valid_register(self) -> None:
        data: Dict[str, Any] = {
            "email": "new_user@example.com",
            "username": "new_user",
            "password": "testuser123",
            "password2": "testuser123",
        }
        url = reverse("user_register")
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, 200)

    def test_invalid_register(self) -> None:
        data: Dict[str, Any] = {
            "email": "new_user@example.com",
            "username": "new_user",
            "password": "testuser123",
            "password2": "testuser12",
        }
        url = reverse("user_register")
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, 400)

    def test_account_activation(self) -> None:
        data: Dict[str, Any] = {"email": self.user.email}
        url = reverse("email_activation")
        response = self.client.post(url, data)
        self.assertTrue(self.user.is_active)
        self.assertEqual(response.status_code, 200)

    def test_profile_delete(self) -> None:
        response = self.client.delete("/api/profile/")
        response2 = self.client.delete("/api/profile/5/")
        self.assertEqual(response2.status_code, 404)
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Profile.objects.filter(user=self.user).exists())
        self.assertFalse(User.objects.filter(id=self.user.id).exists())
