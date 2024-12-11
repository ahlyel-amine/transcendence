from profiles.models import Profile, User
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken


class OauthTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="userTest@test.me",
            username="testUser",
            password="testUser123",
            is_active=True,
        )
        self.profile = Profile.objects.get(user=self.user)
        self.set_jwt_cookies()

    def set_jwt_cookies(self):
        refresh = RefreshToken.for_user(self.user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)
        self.client.cookies["access_token"] = access_token
        self.client.cookies["refresh"] = refresh_token

    def test_valid_oauth_provider_login(self):
        response = self.client.get("/api/oauth/42/login/", HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(response.status_code, 200)
        response = self.client.get(
            response.data["authorization_url"], HTTP_X_CSRFTOKEN="fake_token"
        )
        self.assertEqual(response.status_code, 301)

    def test_invalid_oauth_provider_login(self):
        response = self.client.get("/api/oauth/reddit/login/", HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(response.status_code, 400)

    def test_oauth_provider_callback(self):
        
        response = self.client.get("/api/oauth/42/callback/login/", HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "Authorization code is required")
        response = self.client.get(
            "/api/oauth/42/callback/login/?code=123", HTTP_X_CSRFTOKEN="fake_token"
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "Code verifier not found or expired")
