from typing import Any, Dict

from django.contrib.auth.tokens import default_token_generator
from django.urls import reverse
from profiles.models import Profile, User
from rest_framework import status
from rest_framework.test import APITestCase
from django.middleware.csrf import get_token
from django.test import Client

class TestAuthViews(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="testUser@test.me",
            password="testUser123",
            username="testUser",
            is_active=True,
        )
        self.profile = Profile.objects.get(user=self.user)
        self.token = default_token_generator.make_token(self.user)
        register_url = reverse("user_register")
        register_data: Dict[str, Any] = {
            "email": "testUser@test.me",
            "password": "testUser123",
            "password2": "testUser123",
        }
        self.client.post(register_url, register_data)

    def test_valid_login(self):
        url = reverse("login")
        
        # csrf_token = get_token(self.client)
        login_data: Dict[str, str] = {
            "email": "testUser@test.me",
            "password": "testUser123",
        }
        response = self.client.post(url, login_data, HTTP_X_CSRFTOKEN="csrftoken")
        access_token = self.client.cookies.get("access_token")
        self.assertIsNotNone(access_token)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_invalid_login(self):
        url = reverse("login")

        login_data: Dict[str, str] = {
            "email": "testUser@test.me",
            "password": "testUsertestUser",
        }
        response = self.client.post(url, login_data, HTTP_X_CSRFTOKEN="csrftoken")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_reset_password(self):
        url = reverse("reset_password")
        reset_data: Dict[str, str] = {"email": "testUser@test.me"}
        response = self.client.post(url, reset_data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_reset_password_invalid_user(self):
        url = reverse("reset_password")
        reset_data: Dict[str, str] = {"email": "testUser@teso.me"}
        response = self.client.post(url, reset_data)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_reset_password_success(self):
        url = reverse("reset_password_confirm")
        reset_data: Dict[str, str] = {
            "email": "testUser@test.me",
            "token": self.token,
            "password": "testUser1234",
        }
        response = self.client.post(url, reset_data, format="json")
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("testUser1234"))
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_reset_password_failed(self):
        url = reverse("reset_password_confirm")
        reset_data: Dict[str, str] = {"token": self.token, "password": "testUser1234"}
        response = self.client.post(url, reset_data, format="json")
        self.user.refresh_from_db()
        self.assertEqual(response.data.get("error"), "Email, token and password are required")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
