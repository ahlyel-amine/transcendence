from profiles.models import User, Profile
from django.contrib.auth import authenticate, login
from django.middleware import csrf
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from .serializer import signinSerializer, signoutSerializer
from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.decorators import api_view
from drf_yasg.utils import swagger_auto_schema
from django.conf import settings
from django.utils.crypto import get_random_string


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
                response = Response()
                response.set_cookie(
                    key = settings.SIMPLE_JWT['AUTH_COOKIE'],
                    value = token["access"],
                    expires = settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'],
                    secure = settings.SIMPLE_JWT['AUTH_COOKIE_SECURE'],
                    httponly = settings.SIMPLE_JWT['AUTH_COOKIE_HTTP_ONLY'],
                    samesite = settings.SIMPLE_JWT['AUTH_COOKIE_SAMESITE'],
                )
                response.set_cookie(key='refresh', value=token['refresh'], httponly=True, secure=False, samesite='Strict')
                request.COOKIES.pop('csrftoken', None)
                csrf_token = get_random_string(32)
                response.set_cookie(key='csrftoken', value=csrf_token, httponly=True, secure=False, samesite='Strict')
                response.data = {"message" : "Login successfully", "status_code": status.HTTP_201_CREATED}
                return response
            else:
                Response({"error": "This account is not active!!"}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({"error": "Invalid email or password", "status_code":status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)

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
        refresh_token = request.COOKIES.get('refresh_token')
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
    