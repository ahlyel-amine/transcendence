from django.middleware.csrf import CsrfViewMiddleware
from django.middleware.csrf import get_token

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

        return response