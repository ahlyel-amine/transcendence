
from profiles.models import User, Profile

from rest_framework.response import Response

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializer import RegisterSerializer, ProfileSerializer
from drf_yasg.utils import swagger_auto_schema

class RegisterView(APIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=RegisterSerializer,
        responses={201: RegisterSerializer},
        operation_description="Describe what this endpoint does here",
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
    def get(self, request, pk):
        user = User.objects.get(pk=pk)
        profile = user.profile
        serializer = ProfileSerializer(profile, many=True)
        return Response(serializer.data)