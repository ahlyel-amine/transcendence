from rest_framework_simplejwt.authentication import JWTAuthentication
from django.conf import settings
from django.http import JsonResponse
from rest_framework.authentication import CSRFCheck
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken
from rest_framework.exceptions import AuthenticationFailed
from django.core.exceptions import PermissionDenied
from django.middleware.csrf import get_token

from rest_framework_simplejwt.tokens import RefreshToken

from profiles.models import User
def enforce_csrf(request):
    """
    Enforce CSRF validation.
    """
    check = CSRFCheck(lambda r: JsonResponse({"error": "Invalid CSRF token"}, status=403))
    check.process_request(request)
    reason = check.process_view(request, None, (), {})
    if reason:
        raise PermissionDenied('CSRF Failed: %s' % reason)



class CustomJWTAuthentication(JWTAuthentication):
    """
    Custom authentication class that obtains the token from the cookie and validates it.
    If the access token is expired, it tries to refresh it using the refresh token.
    """

    def authenticate(self, request):
        """
        Authenticate the user by checking for the access token in the cookie
        and using the refresh token if needed.
        """
        # Get the authorization header and refresh token from cookies
        header = self.get_header(request)
        refresh_token = request.COOKIES.get('refresh') or None

        # If no access token in the header, check the cookies for it
        if header is None:
            raw_token = request.COOKIES.get(settings.SIMPLE_JWT['AUTH_COOKIE']) or None
        else:
            raw_token = self.get_raw_token(header)

        if raw_token is None and refresh_token is None:
            return None

        try:
            # Try to validate the access token
            if raw_token:
                validated_token = self.get_validated_token(raw_token)
                user = self.get_user(validated_token)
        except AuthenticationFailed as e:
            return None
        enforce_csrf(request)
        return (user, None)

    

    


