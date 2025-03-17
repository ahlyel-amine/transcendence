from django.db.models import Q
from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Friendship, User
from .serializer import FriendshipSerializer


class FriendshipListView(generics.ListAPIView):
    """
    List friends
    """

    serializer_class = FriendshipSerializer

    def get_queryset(self):

        # List Blocked users
        if "blocked" in self.request.path:
            return Friendship.objects.filter(
                (Q(creator=self.request.user) & Q(blocked_by_creator=True))
                | (Q(friend=self.request.user) & Q(blocked_by_friend=True))
            ).prefetch_related("creator", "friend")

        # List pending requests sent list
        elif "sent" in self.request.path:
            return Friendship.objects.filter(
                Q(creator=self.request.user)
                & Q(status="PENDING")
                & Q(blocked_by_creator=False)
                & Q(blocked_by_friend=False)
            ).prefetch_related("creator", "friend")

        # List pending requests recieved list
        elif "recieved" in self.request.path:
            return Friendship.objects.filter(
                Q(friend=self.request.user)
                & Q(status="PENDING")
                & Q(blocked_by_creator=False)
                & Q(blocked_by_friend=False)
            ).prefetch_related("creator", "friend")

        # Get friends list
        return Friendship.objects.filter(
            (Q(creator=self.request.user) | Q(friend=self.request.user))
            & Q(status="ACCEPTED")
            & Q(blocked_by_creator=False)
            & Q(blocked_by_friend=False)
        ).prefetch_related("creator", "friend")


@api_view(["POST"])
def block_friend(request, username):
    """
    Block friend
    """
    try:
        friend = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(
            {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.user == friend:
        return Response(
            {"error": "You can't block yourself", "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if Friendship.objects.filter(Q(creator=friend) | Q(friend=friend)).exists():
        friendship = Friendship.objects.filter(Q(creator=friend) | Q(friend=friend)).first()

        if friendship.creator == request.user and friendship.blocked_by_creator:
            return Response(
                {"error": "User already blocked", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
            )
        elif friendship.friend == request.user and friendship.blocked_by_friend:
            return Response(
                {"error": "User already blocked", "status_code": status.HTTP_400_BAD_REQUEST},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if friendship.creator == request.user:
            friendship.blocked_by_creator = True
        elif friendship.friend == request.user:
            friendship.blocked_by_friend = True
        friendship.save()
    else:
        Friendship.objects.create(creator=request.user, friend=friend, blocked_by_creator=True)

    return Response(
        {"message": "User blocked successfully", "status_code": status.HTTP_200_OK},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
def unblock_friend(request, username):
    """
    Unblock user
    """

    try:
        friend = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(
            {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.user == friend:
        return Response(
            {"error": "You can't unblock yourself", "status_code": status.HTTP_400_BAD_REQUEST},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if Friendship.objects.filter(Q(creator=friend) | Q(friend=friend)).exists():
        friendship = Friendship.objects.filter(Q(creator=friend) | Q(friend=friend)).first()

        if friendship.creator == request.user and not friendship.blocked_by_creator:
            return Response(
                {
                    "error": "Not Found",
                    "status_code": status.HTTP_404_NOT_FOUND,
                },
                status=status.HTTP_404_NOT_FOUND,
            )
        elif friendship.friend == request.user and not friendship.blocked_by_friend:
            return Response(
                {
                    "error": "Not Found",
                    "status_code": status.HTTP_404_NOT_FOUND,
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if friendship.creator == request.user:
            if not friendship.blocked_by_friend:
                friendship.delete()
            else:
                friendship.blocked_by_creator = False
                friendship.save()
        elif friendship.friend == request.user:
            if not friendship.blocked_by_creator:
                friendship.delete()
            else:
                friendship.blocked_by_friend = False
                friendship.save()
    else:
        return Response(
            {
                "error": "Not Found",
                "status_code": status.HTTP_404_NOT_FOUND,
            },
            status=status.HTTP_404_NOT_FOUND,
        )
    return Response(
        {"message": "User unblocked successfully", "status_code": status.HTTP_200_OK},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
def accept_friend_request(request, username):
    """
    Accept friend request
    """
    try:
        creator = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(
            {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.user == creator:
        return Response(
            {
                "error": "You can't accept your own request",
                "status_code": status.HTTP_400_BAD_REQUEST,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        friendship = Friendship.objects.get(Q(creator=creator, friend=request.user))
    except Friendship.DoesNotExist:
        return Response(
            {"error": "Friendship not found", "status_code": status.HTTP_404_NOT_FOUND},
            status=status.HTTP_404_NOT_FOUND,
        )

    if friendship.blocked_by_creator or friendship.blocked_by_friend:
        return Response(
            {"error": "Forbidden", "status_code": status.HTTP_403_FORBIDDEN},
            status=status.HTTP_403_FORBIDDEN,
        )

    friendship.status = "ACCEPTED"
    friendship.save()
    return Response(
        {"message": "Friend request accepted successfully", "status_code": status.HTTP_200_OK},
        status=status.HTTP_200_OK,
    )


class FriendshipView(generics.CreateAPIView, generics.DestroyAPIView):
    """
    Send friend request, Accept friend request, Reject friend request, Block friend
    """

    serializer_class = FriendshipSerializer

    def get_queryset(self):
        return Friendship.objects.filter(Q(creator=self.request.user) | Q(friend=self.request.user))

    def post(self, request, username):
        """
        Send friend request
        """
        try:
            friend = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        if request.user == friend:
            return Response(
                {
                    "error": "You can't send request to yourself",
                    "status_code": status.HTTP_400_BAD_REQUEST,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if Friendship.objects.filter(
            Q(creator=request.user, friend=friend) | Q(creator=friend, friend=request.user)
        ).exists():
            return Response(
                {"error": "Forbidden", "status_code": status.HTTP_403_FORBIDDEN},
                status=status.HTTP_403_FORBIDDEN,
            )

        Friendship.objects.create(
            creator=request.user, friend=friend, status="PENDING"
        )
        return Response(
            {"message": "Friend request sent successfully", "status_code": status.HTTP_200_OK},
            status=status.HTTP_200_OK,
        )

    def delete(self, request, username):
        """
        Reject friend request  / Delete friend request / delete friend
        """
        try:
            friend = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            friendship = Friendship.objects.get(
                Q(creator=request.user, friend=friend)
                |
                Q(creator=friend, friend=request.user)
            )

        except Friendship.DoesNotExist:
            return Response(
                {"error": "Friendship not found", "status_code": status.HTTP_404_NOT_FOUND},
                status=status.HTTP_404_NOT_FOUND,
            )
        friendship.delete()
        return Response(
            {
                "message": "Friend request deleted successfully",
                "status_code": status.HTTP_200_OK,
            },
            status=status.HTTP_200_OK,
        )
