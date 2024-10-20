from rest_framework.test import APITestCase


class OauthTests(APITestCase):

    def test_valid_oauth_provider_login(self):
        response = self.client.get("/api/oauth/42/login/")
        self.assertEqual(response.status_code, 200)
        response = self.client.get(response.data["authorization_url"])
        self.assertEqual(response.status_code, 301)

    def test_invalid_oauth_provider_login(self):
        response = self.client.get("/api/oauth/reddit/login/")
        self.assertEqual(response.status_code, 400)

    def test_oauth_provider_callback(self):
        response = self.client.get("/api/oauth/42/callback/")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "Authorization code is required")
        response = self.client.get("/api/oauth/42/callback/?code=123")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["error"], "Code verifier not found or expired")
