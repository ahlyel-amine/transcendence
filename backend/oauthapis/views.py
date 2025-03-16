from urllib.parse import urlencode

import requests
from custom_auth.utils import GenerateToken, set_cookie__
from django.conf import settings
from django.contrib.auth import authenticate
from django.core.cache import cache
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .signals import oauth_token_obtained
from .utils import generate_code_challenge, generate_code_verifier
from two_factor_apis.utils import check_2fa_stat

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
        provider = settings.AUTH_PROVIDERS.get(param)

        if not provider:
            return self._error_response(
                f"{param} authentication not supported", status.HTTP_400_BAD_REQUEST
            )

        code = request.GET.get("code")
        if not code:
            return self._error_response(
                "Authorization code is required", status.HTTP_400_BAD_REQUEST
            )

        code_verifier = cache.get("code_x")
        if not code_verifier:
            return self._error_response(
                "Code verifier not found or expired", status.HTTP_400_BAD_REQUEST
            )

        access_token = self._get_access_token(provider, code, code_verifier, param, request)
        if not access_token:
            return self._error_response(
                "Failed to obtain access token", status.HTTP_400_BAD_REQUEST
            )

        results = []
        self._send_oauth_token_signal(access_token, provider, param, results)

        if not results:
            return self._error_response(
                "Failed to process user information", status.HTTP_400_BAD_REQUEST
            )

        return self._handle_user_login(request, results)

    def _error_response(self, message, status):
        return Response({"error": message}, status=status)

    def _get_access_token(self, provider, code, code_verifier, param, request):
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
        try:
            response = requests.post(token_url, data=data, headers={"Accept": "application/json"})
            response.raise_for_status()
            return response.json().get("access_token")
        except requests.RequestException:
            return None

    def _send_oauth_token_signal(self, access_token, provider, param, results):
        oauth_token_obtained.send(
            sender=self.__class__,
            access_token=access_token,
            resource_url=provider.get("user_info_url"),
            p_map=provider["user_info"],
            email_suffix=param,
            results=results,
        )

    def _handle_user_login(self, request, results):
        login_data = results[0].get("email")
        user = authenticate(request, email=login_data, l_type="Checked")
        if user:
            request.session = None
            if user.is_active:
                if check_2fa_stat(user.username):
                    return Response(
                        {"data": {"user":user.username, "twofa_enabled": True}, "status_code": status.HTTP_400_BAD_REQUEST},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                token = GenerateToken(user)
                response = set_cookie__(token, request)
                response.data = {
                    "message": "Login successfully",
                    "status_code": status.HTTP_201_CREATED,
                }
                return response
            else:
                return Response(
                    {"error": "This account is not active!!"}, status=status.HTTP_404_NOT_FOUND
                )
        else:
            return Response(
                {"error": "Invalid email", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
            )
