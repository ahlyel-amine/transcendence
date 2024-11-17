from urllib.parse import urlencode

from django.urls import reverse
from profiles.models import Profile, User
from rest_framework import status
from rest_framework.test import APIRequestFactory, APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

# Create your tests here.


class ApiChatTest(APITestCase):
    def setUp(self):
        self.user_name = "test"
        self.password = "testpassword123"
        self.factory = APIRequestFactory()
        self.user = self.setup_user(self.user_name, self.password)
        self.profile = Profile.objects.get(user=self.user)

    def set_jwt_cookies(self):
        refresh = RefreshToken.for_user(self.user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)
        self.client.cookies["access_token"] = access_token
        self.client.cookies["refresh"] = refresh_token

    @staticmethod
    def setup_user(name: str, _password: str):
        return User.objects.create_user(username=name,
                    email="admin@test.me",
                    password=_password,
                    is_active=True)

    def testAuthGetUsers(self):
        url: str = reverse("chat_users")
        self.set_jwt_cookies()
        res = self.client.get(url, HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def testUnauthGetUsers(self):
        url: str = reverse("chat_users")
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def testUnautorizedAction(self):
        url: str = reverse("chat_users")
        self.set_jwt_cookies()
        res = self.client.post(url)
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def testGetMessages(self):
        self.sender = User.objects.create_user(
            email="testuser2@test.me", username="testuser2", password="testpass2"
        )
        self.sender = Profile.objects.get(user=self.sender)
        self.reciever = User.objects.create_user(
            email="testuser3@test.me", username="testuser3", password="testpass3"
        )
        self.reciever = Profile.objects.get(user=self.reciever)
        self.set_jwt_cookies()
        base_url_endpoint: str = reverse("messages")
        query_params = urlencode({"user_id": 3})
        url: str = f"{base_url_endpoint}?{query_params}"
        res = self.client.get(url, HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def tearDown(self):
        return super().tearDown()
