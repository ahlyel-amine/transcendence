from profiles.models import User, Profile
from django.contrib.auth import authenticate

from rest_framework.response import Response
from .serializer import signinSerializer
from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema



class   loginView(APIView):
    @swagger_auto_schema(
            request_body=signinSerializer,
            responses={201: signinSerializer},
            operation_description="Login User",
    )
    def post(self, request):
        email = request.data['email']
        user = authenticate(email=email, password=request.data['password'])
        if user:
            print('-'*50, f"User {user.username} logged in", '-'*50, sep='\n')
            return Response({"email": email}, status=status.HTTP_200_OK)
        else:
            return Response({"error": "Invalid email or password"}, status=status.HTTP_400_BAD_REQUEST)
