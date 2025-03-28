from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from profiles.models import Profile, User
from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import filters, generics
from .serializer import ProfileSerializer, RegisterSerializer, LeaderboardSerializer, AvatarSerializer
from .signals import activation_email_sent
from rest_framework.parsers import MultiPartParser, FormParser, FileUploadParser
import os
from oauthapis.utils import pixelate_image
from django.core.files.base import ContentFile
from .models import Friendship
from django.db.models import Q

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
            try:
                user = serializer.save()
                activation_email_sent.send(sender=self.__class__, user=user)
            except Exception as e:
                return Response(
                    {"error": str(e), "status_code": status.HTTP_400_BAD_REQUEST},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            return Response(
                {"message": "Please check your email to activate your account."},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )

class UploadAvatarView(generics.CreateAPIView):
    queryset = Profile.objects.all()
    serializer_class = AvatarSerializer
    permission_classes = (IsAuthenticated,)
    parser_classes = [MultiPartParser, FormParser, FileUploadParser]

    @swagger_auto_schema(
        operation_description="Upload avatar",
        manual_parameters=[
            openapi.Parameter(
                name="avatar",
                in_=openapi.IN_FORM,
                type=openapi.TYPE_FILE,
                required=True,
                description="Avatar image file",
            )
        ],
        responses={
            200: openapi.Response(
                "Success",
                openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={"message": openapi.Schema(type=openapi.TYPE_STRING)},
                ),
            ),
            400: openapi.Response(
                "Bad Request",
                openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={"error": openapi.Schema(type=openapi.TYPE_STRING)},
                ),
            ),
        },
    )
    def post(self, request, *args, **kwargs):
        try:
            profile = Profile.objects.get(user=request.user)
        except Profile.DoesNotExist:
            return Response(
                {"error": "Profile not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )

        avatar = request.FILES.get("avatar")
        if not avatar:
            return Response(
                {"error": "Avatar not found", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if avatar.size > 2 * 1024 * 1024:
            return Response(
                {"error": "Avatar size should be less than 2MB"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not avatar.name.endswith((".png", ".jpg", ".jpeg")):
            return Response(
                {"error": "Avatar should be a png, jpg or jpeg image"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if profile.avatar != "avatars/default.jpg" and profile.avatar != "":
            if os.path.exists(profile.avatar.path):
                os.remove(profile.avatar.path)
        try:
            image_bytes = avatar.read()
            pixelated_image_io = pixelate_image(image_bytes)
            
            new_filename = f"{request.user.username}.png"
            
            profile.avatar.save(
                new_filename, 
                ContentFile(pixelated_image_io), 
                save=False
            )
            profile.save()
            
            return Response(
                {"message": "Avatar uploaded successfully"}, 
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"error": f"Error processing image: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST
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
            activation_email_sent.send(sender=self.__class__, user=user)
            return Response(
                {"message": "Please check your email to activate your account."},
                status=status.HTTP_200_OK,
            )
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        except Exception as e:
            return Response(
                {"error": str(e), "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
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
        blocked = Friendship.objects.filter(
            Q(
                Q(friend=user) & Q(creator=self.request.user) & Q(Q(blocked_by_creator=True) | Q(blocked_by_friend=True))
            )
            | 
            Q(
                Q(friend=self.request.user) & Q(creator=user) & Q(Q(blocked_by_friend=True) | Q(blocked_by_creator=True))
            )
        )
        if blocked.exists():
            return Response(
                {"error": "User is blocked", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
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
            profile = Profile.objects.get(user=user)
            serializer = ProfileSerializer(profile)
        except (User.DoesNotExist, Profile.DoesNotExist):
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        else:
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
        blocked_users = Friendship.objects.filter(
            (Q(creator=self.request.user) & Q(blocked_by_creator=True) & Q(blocked_by_friend=False))
            | (Q(friend=self.request.user) & Q(blocked_by_friend=True) & Q(blocked_by_creator=False))
        ).values_list('creator_id', 'friend_id')

        blocked_user_ids = set()
        for creator_id, friend_id in blocked_users:
            blocked_user_ids.add(creator_id)
            blocked_user_ids.add(friend_id)

        queryset = Profile.objects.exclude(user=self.request.user).exclude(
            user__id__in=blocked_user_ids
        )
        return queryset
