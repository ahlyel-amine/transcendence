from django.middleware.csrf import CsrfViewMiddleware
from rest_framework_simplejwt.tokens import RefreshToken

class CustomCsrfViewMiddleware(CsrfViewMiddleware):
    """ "
    Custom middleware that enforces CSRF validation, by getting
    the CSRF token from the cookie and setting it in the request headers.
    """

    def process_view(self, request, callback, callback_args, callback_kwargs):

        if "HTTP_X_CSRFTOKEN" not in request.META:
            csrf_token = request.COOKIES.get("csrftoken")
        else:
            csrf_token = request.META["HTTP_X_CSRFTOKEN"]

        if csrf_token:
            request.COOKIES["csrftoken"] = csrf_token
        request.META["HTTP_X_CSRFTOKEN"] = csrf_token
        return super().process_view(request, callback, callback_args, callback_kwargs)

    def process_response(self, request, response):
        response = super().process_response(request, response)
        response["X-CSRFToken"] = request.META["HTTP_X_CSRFTOKEN"]
        refresh_token = request.COOKIES.get("refresh")
        if "JWT_COOKIE_NEEDS_UPDATE" in request.META and refresh_token:
            refresh = RefreshToken(refresh_token)
            token = {"refresh": str(refresh), "access": str(refresh.access_token)}
            response.set_cookie(
                key="access_token",
                value=token.get("access"),
                expires=request.COOKIES.get("access_token_expires"),
                secure=True,
                httponly=True,
                samesite="lax",
            )
            response.set_cookie(
                key="refresh",
                value=token.get("refresh"),
                httponly=True,
                secure=False,
                samesite="Strict",
            )
        return response