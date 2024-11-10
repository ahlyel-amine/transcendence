from rest_framework_simplejwt.authentication import JWTAuthentication
from django.conf import settings
from django.http import JsonResponse
from rest_framework.authentication import CSRFCheck
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied
from django.middleware.csrf import get_token
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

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
    Custom authentication class that obtains token from cookie and validates it.
    """

    def authenticate(self, request):
        
        header = self.get_header(request)
        refresh = request.COOKIES.get('refresh') or None

        if header is None:
            raw_token = request.COOKIES.get(settings.SIMPLE_JWT['AUTH_COOKIE']) or None
        else:
            raw_token = self.get_raw_token(header)

        if raw_token is None and refresh is None:
            return None

        try:
            if raw_token:
                validated_token = self.get_validated_token(raw_token)
                user = self.get_user(validated_token)
        except AuthenticationFailed as e:
            print(f"Authentication failed with access token: {e}")
            if refresh:
                try:
                    validated_refresh = RefreshToken(refresh)
                    new_refresh_token = str(validated_refresh)
                    request.COOKIES['access_token'] = str(validated_refresh.access_token)
                    request.COOKIES['refresh'] = new_refresh_token
                    validated_token = self.get_validated_token(str(validated_refresh.access_token))
                    user = self.get_user(validated_refresh)
                except AuthenticationFailed as e:
                    print(f"Authentication failed with refresh token: {e}")
                    return None

        # enforce_csrf(request)
        return (self.get_user(validated_token), None)

