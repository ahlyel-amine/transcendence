from profiles.models import User, Profile
from django.contrib.auth import authenticate, login
from django.contrib.auth.tokens import default_token_generator
from django.middleware import csrf
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from .serializer import signinSerializer, signoutSerializer
from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework.views import APIView
from rest_framework.decorators import api_view
from drf_yasg.utils import swagger_auto_schema
from django.conf import settings
from django.utils.crypto import get_random_string
from django.core.mail import send_mail
from backend.settings import EMAIL_HOST_USER
from .utils import validate_token, set_cookie__


def GenerateToken(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }

class   loginView(APIView):
    permission_classes= (AllowAny,)

    @swagger_auto_schema(
            request_body=signinSerializer,
            responses={201: signinSerializer},
            operation_description="Login User",
            tags=['login'],
    )
    def post(self, request):
        email = request.data['email']

        user = authenticate(email=email, password=request.data['password'])
        if user:
            if user.is_active:
                token = GenerateToken(user)
                response = set_cookie__(token)
                request.COOKIES.pop('csrftoken', None)
                csrf_token = get_random_string(32)
                response.set_cookie(key='csrftoken', value=csrf_token, httponly=True, secure=False, samesite='Strict')
                response.data = {"message" : "Login successfully", "status_code": status.HTTP_201_CREATED}
                return response
            else:
                Response({"error": "This account is not active!!"}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({
                "error": "Invalid email or password",
                "status_code":status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST)

@swagger_auto_schema(
            request_body=signoutSerializer,
            responses={201: signoutSerializer},
            operation_description="Logout User",
            methods=['POST'],
            tags=['logout'],
)
@api_view(['POST'])
def logoutView(request):
    try:
        refresh_token = request.COOKIES.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            # Blacklist the refresh token
            token.blacklist()
        response = Response({"message": "Logout successful"}, status=status.HTTP_205_RESET_CONTENT)
        response.delete_cookie('access_token')
        response.delete_cookie('refresh')
        response.delete_cookie('csrftoken')
        
        return response

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class ResetPasswordView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        email = request.data.get('email')
        user = User.objects.filter(email=email).first()
        if user:
            token = default_token_generator.make_token(user)
            send_mail(
                'Password Reset',
                f"Your password reset token is {token}",
                EMAIL_HOST_USER,
                [email],
                fail_silently=False
            )
            return Response({"message": "Password reset token sent to your mail"},
            status=status.HTTP_200_OK)
        return Response(
            {"error": "User not found.", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )

class ResetPasswordConfirmView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        email = request.data['email']
        token = request.data['token']
        password = request.data['password']
        if not all([email, token, password]):
            return Response(
                {"error": "Email, token and password are required", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.filter(email=email).first()
        if user and default_token_generator.check_token(user, token):
            user.set_password(password)
            user.save()
            return Response({"message": "Password reset successful"}, status=status.HTTP_200_OK)
        return Response(
            {"error": "Invalid token or email", "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )


class RefreshTokenView(APIView):
    permission_classes = (AllowAny,)
    
    def get(self, request):
        access_token = request.COOKIES.get('access_token')
        refresh_token = request.COOKIES.get('refresh')
        if not all([access_token, refresh_token]):
            return Response(
                {"error": "Unauthorized user", "status_code": status.HTTP_401_UNAUTHORIZED},
                status=status.HTTP_401_UNAUTHORIZED)
        try:
            validate_token(refresh_token)
            refresh = RefreshToken(refresh_token)
            token = {"refresh": str(refresh), "access": str(refresh.access_token)}
            response = set_cookie__(token)
            response.data = {"message": "Access token refreshed", "status_code": status.HTTP_200_OK}
        except (Exception, AuthenticationFailed) as e:
            return Response(
                {"error": str(e), "status_code": status.HTTP_401_UNAUTHORIZED},
                status=status.HTTP_401_UNAUTHORIZED)
        else:
            return response
