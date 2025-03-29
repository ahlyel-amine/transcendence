from threading import Thread
from django.contrib.auth import authenticate
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from drf_yasg.utils import swagger_auto_schema
from profiles.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from backend.config.apps.auth import EMAIL_HOST_USER
from .serializer import signinSerializer, signoutSerializer
from .utils import set_cookie__, validate_token
from two_factor_apis.utils import check_2fa_stat
from logging import getLogger

logger = getLogger(__name__)

def GenerateToken(user):
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


class loginView(APIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=signinSerializer,
        responses={201: signinSerializer},
        operation_description="Login User",
        tags=["login"],
    )
    def post(self, request):
        email = request.data.get("email")
        username = request.data.get("username")
        user = authenticate(username=username, password=request.data["password"], email=email)
        if user:
            if check_2fa_stat(user.username):
                return Response(
                    {"data": {"user":user.username, "twofa_enabled": True}, "status_code": status.HTTP_400_BAD_REQUEST},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if user.is_active:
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
                {"error": "Invalid email or password", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
            )


@swagger_auto_schema(
    request_body=signoutSerializer,
    responses={201: signoutSerializer},
    operation_description="Logout User",
    methods=["POST"],
    tags=["logout"],
)
@api_view(["POST"])
@permission_classes([AllowAny])
def logoutView(request):
    refresh_token = request.COOKIES.get("refresh")
    if not refresh_token:
        return Response(
            {"error": "No refresh token found", "status_code": status.HTTP_401_UNAUTHORIZED},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    try:
        validate_token(refresh_token)
        response =  Response(
            {"message": "User logged out successfuly", "status_code": status.HTTP_200_OK},
            status=status.HTTP_200_OK,
        )
    except Exception as e:
        response = Response(
            {"error": str(e), "status_code": status.HTTP_401_UNAUTHORIZED},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    finally:
        response.delete_cookie("access_token")
        response.delete_cookie("refresh")
        return response


class ResetPasswordView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        email = request.data.get("email")
        user = User.objects.filter(email=email).first()
        if user:
            self._send_reset_email_async(user, email)
            return Response(
                {"message": "Password reset token sent to your mail"}, status=status.HTTP_200_OK
            )
        return Response(
            {"error": "User not found.", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )
    
    def _send_reset_email_async(self, user, email):
        """Send reset email asynchronously with proper error handling"""
        def send_email_task():
            try:
                token = default_token_generator.make_token(user)
                send_mail(
                    "Password Reset",
                    f"Your password reset token is {token}",
                    EMAIL_HOST_USER,
                    [email],
                    fail_silently=True
                )
            except Exception as e:
                logger.error(f"Failed to send password reset email: {str(e)}")
                
        email_thread = Thread(target=send_email_task)
        email_thread.daemon = True
        email_thread.start()
        logger.debug(f"Email thread status: {'running' if email_thread.is_alive() else 'completed'}")
        


class ResetPasswordConfirmView(APIView):
    permission_classes = (AllowAny,)
    def post(self, request):
        email = request.data.get("email")
        token = request.data.get("token")
        password = request.data.get("password")
        if not all([email, token, password]):
            return Response(
                {
                    "error": "Email, token and password are required",
                    "status_code": status.HTTP_400_BAD_REQUEST,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(email=email).first()
        if user and default_token_generator.check_token(user, token):
            user.set_password(password)
            user.save()
            return Response(
                {"message": "Password reset successful"}, status=status.HTTP_201_CREATED
            )
        return Response(
            {"error": "Invalid token or email", "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )


class RefreshTokenView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        access_token = request.COOKIES.get("access_token")
        refresh_token = request.COOKIES.get("refresh")
        if not all([access_token, refresh_token]):
            return Response(
                {"error": "Unauthorized user", "status_code": status.HTTP_401_UNAUTHORIZED},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        try:
            validate_token(refresh_token)
            refresh = RefreshToken(refresh_token)
            token = {"refresh": str(refresh), "access": str(refresh.access_token)}
            response = set_cookie__(token, request)

            response.data = {"message": "Access token refreshed", "status_code": status.HTTP_200_OK}
        except (Exception, AuthenticationFailed) as e:
            return Response(
                {"error": str(e), "status_code": status.HTTP_401_UNAUTHORIZED},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        else:
            return response

class ChangePasswordView(APIView):

    @swagger_auto_schema(
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                "current_password": openapi.Schema(type=openapi.TYPE_STRING),
                "new_password": openapi.Schema(type=openapi.TYPE_STRING),
                "confirm_password": openapi.Schema(type=openapi.TYPE_STRING),
            },
        ),
        responses={200: "Password changed successful"},
        operation_description="Change user password",
    )
    def post(self, request, *args, **kwargs):
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")
        if not all([current_password, new_password, confirm_password]):
            return Response(
                {
                    "error": "Current password, new password and confirm password are required.",
                    "status_code": status.HTTP_400_BAD_REQUEST,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        if new_password != confirm_password:
            return Response(
                {"error": "New password and confirm password do not match."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not request.user.check_password(current_password):
            return Response(
                {"error": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(new_password)
        request.user.save()
        return Response(
            {"message": "Password reset successful"}, status=status.HTTP_200_OK
        )
