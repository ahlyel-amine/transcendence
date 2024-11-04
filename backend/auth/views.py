from profiles.models import User, Profile
from django.contrib.auth import authenticate, login
from django.middleware import csrf
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from .serializer import signinSerializer
from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.conf import settings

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
                    samesite = settings.SIMPLE_JWT['AUTH_COOKIE_SAMESITE']
                )
                csrf.get_token(request)
                response.data = {"message" : "Login successfully","data":token}
                return response
            else:
                Response({"error": "This account is not active!!"}, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({"error": "Invalid email or password", "status_code":status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)
