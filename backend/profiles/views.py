from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from profiles.models import Profile, User
from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import filters
from .serializer import ProfileSerializer, RegisterSerializer, LeaderboardSerializer
from .signals import activation_email_sent

class LeaderboardView(ListAPIView):

    permission_classes = (IsAuthenticated,)
    serializer_class = LeaderboardSerializer
    queryset = Profile.objects.all().order_by("-xp")[:100]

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
            user = serializer.save()
            activation_email_sent.send(sender=self.__class__, user=user)

            return Response(
                {"message": "Please check your email to activate your account."},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )


class EmailActivationView(APIView):
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        operation_description="Reactivate inactive user",
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                "email": openapi.Schema(
                    type=openapi.TYPE_STRING, description="inactive user email"
                ),
            },
            required=["email"],
        ),
        responses={
            200: openapi.Response(
                "Success",
                openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={"message": openapi.Schema(type=openapi.TYPE_STRING)},
                ),
            ),
            404: openapi.Response(
                "User Not Found",
                openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={"error": openapi.Schema(type=openapi.TYPE_STRING)},
                ),
            ),
        },
    )
    def post(self, request):
        email = request.data.get("email")
        try:
            user = User.objects.get(email=email)
            if user.is_active:
                return Response(
                    {"message": "User is already active", "status_code": status.HTTP_200_OK},
                    status=status.HTTP_200_OK,
                )
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        activation_email_sent.send(sender=self.__class__, user=user)
        return Response(
            {"message": "Please check your email to activate your account."},
            status=status.HTTP_200_OK,
        )


class SingleProfileView(APIView):
    """
    retrieve update and delete profile
    """

    def get(self, request, username):
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfileSerializer(Profile.objects.get(user=user))
        return Response(serializer.data)

class ProfileView(APIView):
    """
    retrieve update and delete profile
    """

    def get(self, request):
        try:
            user = User.objects.get(id=request.user.id)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfileSerializer(Profile.objects.get(user=user))
        return Response(serializer.data)

    @swagger_auto_schema(
        request_body=ProfileSerializer,
        responses={200: ProfileSerializer},
        operation_description="update profile",
    )
    def put(self, request):
        try:
            user = User.objects.get(id=request.user.id)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        profile = Profile.objects.get(user=user)
        serializer = ProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(
            {"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )

    def delete(self, request):
        try:
            user = User.objects.get(id=request.user.id)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        else:
            user.delete()

            return Response(
                {"messege": "Profile deleted successfuly"}, status=status.HTTP_204_NO_CONTENT
            )


class ProfilesListView(ListAPIView):
    """
    List all profiles
    """

    permission_classes = (IsAuthenticated,)
    serializer_class = ProfileSerializer
    filter_backends = [filters.SearchFilter]
    queryset = Profile.objects.all()
    search_fields = ["user__username"]

    def get_queryset(self):
        queryset = Profile.objects.exclude(user=self.request.user)
        return queryset
