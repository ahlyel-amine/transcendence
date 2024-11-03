
from profiles.models import User, Profile, Friendship
from django.db.models import Q
from rest_framework.response import Response

from rest_framework import status, generics
from rest_framework.generics import ListAPIView
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializer import (RegisterSerializer,
                        ProfileSerializer,
                        FriendshipSerializer,)
from drf_yasg.utils import swagger_auto_schema

from .signals import activation_email_sent
# from django_filters.rest_framework import DjangoFilterBackend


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

            return Response({"message": "Please check your email to activate your account."}, status=status.HTTP_200_OK)
        return Response({"error": serializer.errors, "status_code": status.HTTP_400_BAD_REQUEST}, status=status.HTTP_400_BAD_REQUEST)

class ProfileView(APIView):
    permission_classes = (AllowAny,)

    """
    retrieve update and delete profile
    """
    def get(self, request, pk):
        try:
            user = User.objects.get(id=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND}, status=status.HTTP_404_NOT_FOUND)
        serializer = ProfileSerializer(Profile.objects.get(user=user))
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
    permission_classes = (IsAuthenticated,)
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer


# class FriendListView(generics.ListAPIView):
#     '''
#     List friendship, you can filter by friend, creator, status, blocked_by_creator, blocked_by_friend to customize the list of friends, blocked friends, pending friends, rejected friends.
#     '''

#     serializer_class = FriendshipSerializer
#     filterset_fields = ['friend', 'creator', 'status', 'blocked_by_creator', 'blocked_by_friend']
#     filter_backends = [DjangoFilterBackend,]

#     def get_queryset(self):
#         '''
#         Get friends list / blocked friends list / pending friends list / rejected friends list
#         '''
#         return Friendship.objects.filter(Q(creator=self.request.user) | Q(friend=self.request.user)).prefetch_related('creator', 'friend')


