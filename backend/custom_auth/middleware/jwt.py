from django.utils.deprecation import MiddlewareMixin
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings

class JWTMiddleware(MiddlewareMixin):
    """
    Middleware to validate the JWT token.
    """
    
    def _set_jwt_cookies(self, request, response):
        """
        Set the new access & refresh token in the HttpOnly cookie.
        """
        xrefresh_token = request.COOKIES.get("refresh")
        if not xrefresh_token:
            return
        refresh = RefreshToken(xrefresh_token)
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
            secure=settings.SIMPLE_JWT["AUTH_COOKIE_SECURE"],
            samesite="Strict",
        )
        request.META["JWT_COOKIE_NEEDS_UPDATE"] = False


    def process_response(self, request, response):
        if request.META.get("JWT_COOKIE_NEEDS_UPDATE", True):
            self._set_jwt_cookies(request, response)
        return response
        