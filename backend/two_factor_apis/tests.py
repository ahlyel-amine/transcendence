from urllib.parse import urlencode

import pyotp
from django.urls import reverse
from profiles.models import User
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from .models import TwoFaBase


class TwoFaApiTest(APITestCase):
    def setUp(self):
        self.user_name = "test_user"
        self.email = "user@test.me"
        self.password = "testpassword123"
        self.user = self.setup_user(email=self.email, name=self.user_name, _password=self.password)
        self.set_jwt_cookies()

    def set_jwt_cookies(self):
        refresh = RefreshToken.for_user(self.user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)
        self.client.cookies["access_token"] = access_token
        self.client.cookies["refresh"] = refresh_token

    @staticmethod
    def setup_user(email: str, name: str, _password: str):
        return User.objects.create_user(email=email,
                                        username=name,
                                        password=_password,
                                        is_active=True)

    @staticmethod
    def setup_2fa(user):
        twofa_obj = TwoFaBase(user=user, key=pyotp.random_base32())
        twofa_obj.save()
        return twofa_obj

    def testTwoFaStat(self):
        base_url_endpoint: str = reverse("2fa_stat")
        query_params = urlencode({"user_name": self.user_name})
        url: str = f"{base_url_endpoint}?{query_params}"

        response = self.client.get(url, HTTP_X_CSRFTOKEN="fake_token")
        rbody = response.content.decode().find("false")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(bool(rbody > -1), True)

    def testTwoFaDisable(self):
        base_url_endpoint: str = reverse("2fa_disable")
        query_params = urlencode({"user_id": self.user.id})
        url: str = f"{base_url_endpoint}?{query_params}"
        self.twofa = self.setup_2fa(self.user)
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def testBackupGenerator(self):
        base_url_endpoint: str = reverse("backup_codes", kwargs={"id": self.user.id})
        url: str = f"{base_url_endpoint}"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test2FaSetup(self):
        base_url_endpoint: str = reverse("2fa_setup", kwargs={"id": self.user.id})
        self.twofa = self.setup_2fa(self.user)
        response = self.client.get(base_url_endpoint, HTTP_X_CSRFTOKEN="fake_token")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(TwoFaBase.objects.count(), 1)

    def test2FaValidator(self):
        base_url_endpoint: str = reverse("validator")
        twofa = self.setup_2fa(self.user)
        totp = pyotp.TOTP(twofa.key)
        data = {"code": totp.now(), "user_id": self.user.id}
        response = self.client.post(base_url_endpoint, data)
        self.assertEqual(response.data.get("msg"), "valid")
        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        data["code"] = "234567"
        response = self.client.post(base_url_endpoint, data)
        self.assertEqual(response.data.get("msg"), "invalid")
        data["user_id"] = 99
        response = self.client.post(base_url_endpoint, data)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
