
from profiles.models import User, Profile

from rest_framework.response import Response

from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializer import RegisterSerializer, ProfileSerializer
from drf_yasg.utils import swagger_auto_schema

class RegisterView(APIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=RegisterSerializer,
        responses={201: RegisterSerializer},
        operation_description="Create new User",
    )
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response({"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)
        
class ProfileView(APIView):
    """
    retrieve update and delete profile
    """
    def get(self, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND}, status=status.HTTP_404_NOT_FOUND)
        serializer = ProfileSerializer(Profile.objects.get(user), many=True)
        return Response(serializer.data)
    @swagger_auto_schema(
        request_body=ProfileSerializer,
        responses={200: ProfileSerializer},
        operation_description="update profile",
    )
    def put(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND}, status=status.HTTP_404_NOT_FOUND)
        profile = Profile.objects.get(user=user)
        serializer = ProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response({"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)
    
    def delete(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND}, status=status.HTTP_404_NOT_FOUND)
        user.delete()
        return Response({"messege": "Profile deleted successfuly"},status=status.HTTP_204_NO_CONTENT)
    
class ProfilesListView(ListAPIView):
    '''
    List all profiles
    '''
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer