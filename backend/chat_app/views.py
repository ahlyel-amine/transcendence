from rest_framework import status
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import MessageGetSerializer, UserGetSerializer
from custom_auth.authenticate import CustomJWTAuthentication
from profiles.models import Profile, User

from .utils import check_request_id, filter_msgs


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
        try:
            other_user_id, current_user = check_request_id(request)
            msgs_obj = filter_msgs(current_user, other_user_id)
            serializer = MessageGetSerializer(msgs_obj, many=True)

            return Response(serializer.data, status=200)
        except (User.DoesNotExist, ValueError) as e:
            return Response(
                {"error": f"Error in getting messages: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            return Response({"message": f"{str(e)}"}, status=status.HTTP_200_OK)
from rest_framework import status
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from profiles.models import Profile, User
from .models import Message
from .serializers import MessageGetSerializer, UserGetSerializer
from custom_auth.authenticate import CustomJWTAuthentication

from .utils import check_request_id, filter_msgs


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
        try:
            other_user_id, current_user = check_request_id(request)
            msgs_obj = filter_msgs(current_user, other_user_id)
            serializer = MessageGetSerializer(msgs_obj, many=True)

            return Response(serializer.data, status=200)
        except (User.DoesNotExist, ValueError) as e:
            return Response(
                {"error": f"Error in getting messages: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            return Response({"message": f"{str(e)}"}, status=status.HTTP_200_OK)


class UserChatsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        current_user = request.user
        
        chat_partners = User.objects.filter(
            Q(sent_messages__receiver=current_user) | 
            Q(received_messages__sender=current_user)
        ).distinct()
        
        result = []
        for user in chat_partners:
            last_message = Message.objects.filter(
                Q(sender=current_user, receiver=user) |
                Q(sender=user, receiver=current_user)
            ).order_by('-timestamp').first()
            
            if last_message:
                result.append({
                    'username': user.username,
                    'avatar': user.avatar.url if user.avatar else "/avatars/default.jpg",
                    'last_message': {
                        'content': last_message.content,
                        'timestamp': last_message.timestamp,
                        'is_read': last_message.is_read if hasattr(last_message, 'is_read') else None,
                        'sender_id': last_message.sender.id
                    }
                })
        
        return Response(result)