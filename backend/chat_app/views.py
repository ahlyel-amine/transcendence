from rest_framework import status
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from .serializers import (
    MessageGetSerializer,
    UserGetSerializer,
    LastMessageSerializer,
    ChatPartnerSerializer
)
from django.contrib.auth.models import AnonymousUser
from custom_auth.authenticate import CustomJWTAuthentication
from profiles.models import Profile, User, Friendship
from .models import Message
from .utils import get_ids, filter_msgs

class ReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS


class UsersView(APIView):
    authentication_classes = [CustomJWTAuthentication]
    permission_classes = [IsAuthenticated & ReadOnly]

    def get(self, request):
        try:
            user_obj = Profile.objects.exclude(user=request.user)

            if user_obj.count() == 0:
                return Response(
                    {"message": "No users to list"}, status=status.HTTP_200_OK
                )
            serializer = UserGetSerializer(user_obj, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": f"{e}"}, status=status.HTTP_400_BAD_REQUEST)


class MessagesView(APIView):

    def get(self, request):

        if isinstance(request.user, AnonymousUser):
            return Response(
                {"Error": "User is not authenticated"},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            other_user_id = get_ids(request.query_params.get("username"))
            msgs_obj = filter_msgs(request.user.id, other_user_id)
        except Exception as err:
            return Response({"message": f"{err}"}, status=err.error_code)
        else:
            serializer = MessageGetSerializer(msgs_obj, many=True)
            return Response(serializer.data, status=200)


def blocked_users(current_user: User):
    blocked_user_ids = Friendship.objects.filter(
        (Q(creator=current_user) & Q(blocked_by_creator=True)) |
        (Q(friend=current_user) & Q(blocked_by_friend=True)) |
        (Q(creator=current_user) & Q(blocked_by_friend=True)) |
        (Q(friend=current_user) & Q(blocked_by_creator=True))
    ).values_list('creator_id', 'friend_id').distinct()

    blocked_ids = set()
    for creator_id, friend_id in blocked_user_ids:
        if creator_id != current_user.id:
            blocked_ids.add(creator_id)
        if friend_id != current_user.id:
            blocked_ids.add(friend_id)

    return blocked_ids

def get_chat_partner_data(chat_partners, current_profile):
    """
    Process chat partners and generate serialized data with last messages for each one.
    
    Args:
        chat_partners: QuerySet of Profile objects representing chat partners
        current_profile: Profile object of the current user
        
    Returns:
        List of serialized chat partner data with their last message
    """
    try:
        blocked_ids = blocked_users(current_profile.user)
        result = []
        
        for user in chat_partners:
            last_message = Message.objects.filter(
                Q(sender=current_profile, reciever=user) |
                Q(sender=user, reciever=current_profile)
            ).order_by('-timestamp').first()
            
            if last_message:
                chat_data = {
                    'username': user.user.username,
                    'avatar': user.avatar.url if user.avatar else "/media/avatars/default.jpg",
                    'last_message': {
                        'content': last_message.content,
                        'timestamp': last_message.timestamp,
                        'sender_id': last_message.sender.id,
                        'is_blocked': user.user.id in blocked_ids
                    }
                }
                
                serializer = ChatPartnerSerializer(data=chat_data)
                serializer.is_valid(raise_exception=True)
                result.append(serializer.validated_data)
    except Exception as e:
        result = None
    return result

class UserChatsView(APIView):
    
    def get(self, request):
        current_user = request.user
        result = []
        if not current_user:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        
        current_profile = Profile.objects.get(user=current_user)
        
        chat_partners = Profile.objects.filter(
            Q(send_message__reciever=current_profile) | 
            Q(recieve_message__sender=current_profile)
        ).select_related('user').distinct().exclude(id=current_profile.id)
        if not chat_partners.exists():
            return Response(
                result, 
                status=status.HTTP_200_OK
            )

        result = get_chat_partner_data(chat_partners, current_profile)
        if not result:
            return Response(
                {"error": "Error in fetching chat partners"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(result, status=status.HTTP_200_OK)
