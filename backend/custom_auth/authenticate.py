import jwt
from django.conf import settings
from django.core.exceptions import PermissionDenied
from django.http import JsonResponse
from rest_framework.authentication import CSRFCheck
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication
from abc import ABC, abstractmethod
from django.middleware.csrf import get_token
from profiles.models import User
from django.utils.timezone import now

class Validators(ABC):
    """
    Abstract class for validators.
    """
    @abstractmethod
    def __init__(self, token=None, **kwargs):
        self.token = token
        self.rtoken = kwargs.get("refresh", None)

    @abstractmethod
    def __refresh_validate__(self, value):
        return value
    
    @abstractmethod
    def __access_validate__(self, obj, value):
        return obj(value)

class JWTValidator(Validators):
    """
    Validator class for JWT token.
    """
    def __init__(self, token=None, **kwargs):
        super().__init__(token, **kwargs)

    def tokens_checker(self):
        """
        Check if the refresh token is present.
        """
        if not all([self.token, self.rtoken]):
            return False
        return True

    def __refresh_validate__(self, value):
        """
        Validate the token.
        """
        if not value:
            return None
        try:
            validated_token = jwt.decode(value, settings.SECRET_KEY, algorithms=["HS256"])
            print("%"*50, validated_token, "%"*50, sep="\n")
            user_id = validated_token["user_id"]
            user = User.objects.get(id=user_id)
            exp_timestamp = validated_token["exp"]
            if exp_timestamp < now().timestamp():
                raise jwt.ExpiredSignatureError
        except User.DoesNotExist:
            return None
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
        return user
    
    def __access_validate__(self, obj, value):
        """
        Validate the access token.
        """
        validated_token = None
        try:
            validated_token = obj(value)
        except AuthenticationFailed:
            raise AuthenticationFailed("Invalid access token")
        return validated_token


def enforce_csrf(request):
    """
    Enforce CSRF validation.
    """

    check = CSRFCheck(lambda r: JsonResponse({"error": "Invalid CSRF token"}, status=403))
    check.process_request(request)
    reason = check.process_view(request, None, (), {})
    if reason:
        raise PermissionDenied("CSRF Failed: %s" % reason)
    # get_token(request)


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
        refresh_token = request.COOKIES.get("refresh") or None
        if header is None:
            raw_token = request.COOKIES.get(settings.SIMPLE_JWT["AUTH_COOKIE"]) or None
        else:
            raw_token = self.get_raw_token(header)

        
        validator = JWTValidator(token=raw_token, refresh=refresh_token)

        if not validator.tokens_checker():
            return None

        try:
            validated_token = validator.__access_validate__(self.get_validated_token, raw_token)
            user = self.get_user(validated_token)
        except AuthenticationFailed as msg:
            user = validator.__refresh_validate__(refresh_token)
            if not user:
                return None
            request.META["JWT_COOKIE_NEEDS_UPDATE"] = True
            # request.META["CSRF_COOKIE_NEEDS_UPDATE"] = False
            # request.COOKIES["access_token"] = "HERE"
            # request.COOKIES["refresh"] = "HERE"
            return (user, True)
        enforce_csrf(request)

        return (user, True)