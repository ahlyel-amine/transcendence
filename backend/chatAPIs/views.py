from chatAPIs.serializers import MessageGetSerializer, UserGetSerializer
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.permissions import SAFE_METHODS, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .utils import check_request_id, filter_msgs

User = get_user_model()


class ReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS


class UsersView(APIView):
    authentication_classes = [SessionAuthentication, TokenAuthentication]
    permission_classes = [IsAuthenticated & ReadOnly]

    def get(self, request):
        try:
            user_obj = User.objects.exclude(id=request.user.id)
            if user_obj.count() == 0:
                return Response({"message": "No users to list"}, status=status.HTTP_200_OK)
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
            return Response({"error": f"{str(e)}"})
