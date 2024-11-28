from urllib.parse import urlencode

import requests
from custom_auth.views import OauthloginView
from django.conf import settings
from django.core.cache import cache
from profiles.models import User
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory
from rest_framework.views import APIView

from .signals import oauth_token_obtained
from .utils import generate_code_challenge, generate_code_verifier


class OauthProviderLoginView(APIView):
    """
    Serves  42/google/github's authorization URL to client
    """

    permission_classes = (AllowAny,)

    def get(self, request, param):
        provider = settings.AUTH_PROVIDERS.get(param, None)
        if not provider:
            return Response(
                {"error": f"{param} authentification not supported"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        code_verifier = generate_code_verifier()
        url_params = provider.get("LOGIN_URL_PARAMS")
        url_params["redirect_uri"] = request.build_absolute_uri(url_params["redirect_uri"])
        if param != "42":
            url_params["code_challenge"] = generate_code_challenge(code_verifier)
        else:
            url_params["state"] = code_verifier
        # Store code verifier in cache
        cache.set("code_x", code_verifier, 60)
        return Response(
            {"authorization_url": "".join([provider["authoz_url"], "?", urlencode(url_params)])}
        )


class OauthProviderCallbackView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request, param):
        provider = settings.AUTH_PROVIDERS.get(param, None)
        if not provider:
            return Response({"error": f"{param} authentification not supported"}, status=400)
        code = request.GET.get("code")

        if not code:
            return Response({"error": "Authorization code is required"}, status=400)

        code_verifier = cache.get("code_x")
        if not code_verifier:
            return Response({"error": "Code verifier not found or expired"}, status=400)
        token_url = provider.get("token_url")
        redirect_uri = request.build_absolute_uri(provider["LOGIN_URL_PARAMS"]["redirect_uri"])
        data = {
            "client_id": provider["LOGIN_URL_PARAMS"]["client_id"],
            "client_secret": provider["client_secret"],
            "code": code,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
        }
        if param != "42":
            data["code_verifier"] = code_verifier
        else:
            data["state"] = code_verifier
        # Exchange code for access token
        headers = {"Accept": "application/json"}
        response = requests.post(token_url, data=data, headers=headers)
        access_token = response.json().get("access_token")
        if not access_token:
            return Response({"error": "Failed to obtain access token"}, status=400)
        results = []

        oauth_token_obtained.send(
            sender=self.__class__,
            access_token=access_token,
            resource_url=provider.get("user_info_url"),
            p_map=provider["user_info"],
            email_suffix=param,
            results=results,
        )
        factory = APIRequestFactory()
        request = factory.post(
            "/api/auth/oauthlogin/", {"email": results[0]["email"]}, format="json"
        )
        request.session = None
        view = OauthloginView.as_view()
        res = view(request)
        if res.status_code != 200:
            User.objects.get(email=results[0]["email"]).delete()
        return res
