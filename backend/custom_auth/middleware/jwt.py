import jwt
from django.conf import settings
from django.utils.deprecation import MiddlewareMixin
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils.timezone import now
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError

class JWTMiddleware(MiddlewareMixin):
    """
    Middleware to validate the JWT token.
    """
    def _validate_token(self, token):
        """Check if token is valide"""
        try:
            validated_token = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            user_id = validated_token["user_id"]
            exp_timestamp = validated_token["exp"]
            if exp_timestamp < now().timestamp():
                raise jwt.ExpiredSignatureError
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Token expired")
        except jwt.InvalidTokenError:
            raise AuthenticationFailed("Invalid token")
        return True

    def _set_jwt_cookies(self, request, response):
        """
        Set the new access & refresh token in the HttpOnly cookie.
        """
        xrefresh_token = request.COOKIES.get("refresh")
        if not xrefresh_token:
            return
        try:
            # self._validate_token(xrefresh_token)
            refresh = RefreshToken(xrefresh_token)
        except TokenError:
            pass
        else:    
            token = {"refresh": str(refresh), "access": str(refresh.access_token)}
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
        finally:
            request.META["JWT_COOKIE_NEEDS_UPDATE"] = False
        
            

    def process_response(self, request, response):
        if "JWT_COOKIE_NEEDS_UPDATE" in request.META:
            self._set_jwt_cookies(request, response)
        return response
