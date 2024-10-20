from urllib.parse import urlencode

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APIRequestFactory, APITestCase

# Create your tests here.


class ApiChatTest(APITestCase):
    def setUp(self):
        self.user_name = "test"
        self.password = "testpassword123"
        self.factory = APIRequestFactory()
        self.user = self.setup_user(self.user_name, self.password)
        self.token = Token.objects.create(user=self.user)
        self.token.save()

    @staticmethod
    def setup_user(name: str, _password: str):
        User = get_user_model()
        return User.objects.create_user(username=name, password=_password)

    def testAuthGetUsers(self):
        url: str = reverse("chat_users")
        self.client.login(username=self.user_name, password=self.password)
        res = self.client.get(url)
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def testUnauthGetUsers(self):
        url: str = reverse("chat_users")
        res = self.client.get(url)
        self.assertEqual(res.status_code, 403)

    def testGetMessages(self):
        User = get_user_model()
        self.sender = User.objects.create_user(username="testuser2", password="testpass2")
        self.reciever = User.objects.create_user(username="testuser3", password="testpass3")
        base_url_endpoint: str = reverse("messages")
        query_params = urlencode({"user_id": 2})
        url: str = f"{base_url_endpoint}?{query_params}"
        self.client.login(username=self.user_name, password=self.password)
        res = self.client.get(url)

        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def testUnautorizedAction(self):
        url: str = reverse("chat_users")
        self.client.login(username=self.user_name, password=self.password)

        res = self.client.post(url)
        self.assertEqual(res.status_code, 403)

    def tearDown(self):
        return super().tearDown()
