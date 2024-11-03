from profiles.models import User, Profile
from django.contrib.auth import authenticate, login

from rest_framework.response import Response
from .serializer import signinSerializer
from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema
from rest_framework.permissions import AllowAny, IsAuthenticated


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
        if user and user.is_active:
            login(request, user)
            return Response({"message": "user logged successfuly", "status_code": status.HTTP_200_OK}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Invalid email or password", "status_code":status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)
