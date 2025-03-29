import jwt
from django.conf import settings
from django.middleware.csrf import get_token
from django.utils.timezone import now
from profiles.models import User
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

class tokenValidationException(Exception):
    def __init__(self, msg, error_code):
        super().__init__(msg)
        self.error_code = error_code

def GenerateToken(user):
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }

def is_expired(token):
    """Check if token is expired"""
    try:
        validated_token = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        exp_timestamp = validated_token["exp"]
        if exp_timestamp < now().timestamp():
            return True
    except jwt.ExpiredSignatureError:
        return True
    else:
        return False

def validate_token(token):
    """Check if token is valide"""
    try:
        validated_token = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        user_id = validated_token["user_id"]
        user = User.objects.get(id=user_id)
        exp_timestamp = validated_token["exp"]
        if exp_timestamp < now().timestamp():
            raise jwt.ExpiredSignatureError
    except User.DoesNotExist:
        raise tokenValidationException("User does not exist", 404)
    except jwt.ExpiredSignatureError:
        raise tokenValidationException("Token expired", 401)
    except jwt.InvalidTokenError:
        raise tokenValidationException("Invalid token", 401)
    return user


def set_cookie__(token, request):
    """
    Set the new access & refresh token in the HttpOnly cookie.
    """
    response = Response()
    response.set_cookie(
        key=settings.SIMPLE_JWT["AUTH_COOKIE"],
        value=str(token.get("access")),
        expires=settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"],
        secure=settings.SIMPLE_JWT["AUTH_COOKIE_SECURE"],
        httponly=settings.SIMPLE_JWT["AUTH_COOKIE_HTTP_ONLY"],
        samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],
    )
    response.set_cookie(
        key="refresh",
        value=str(token.get("refresh")),
        httponly=True,
        secure=False,
        samesite="Strict",
    )

    request.COOKIES.pop("csrftoken", None)
    csrf_token = get_token(request)

    response.set_cookie(
        key="csrftoken", value=csrf_token, httponly=True, secure=False, samesite="lax"
    )
    return response
