from django.db.models import Q
from rest_framework import status
from profiles.models import User

from .models import Message


class ChatApiCustomException(Exception):
    def __init__(self, msg, error_code):
        super().__init__(msg)
        self.error_code = error_code


def get_ids(username: str) -> str:

    if not username:
        raise ChatApiCustomException("Username is required", status.HTTP_400_BAD_REQUEST)
    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        raise ChatApiCustomException("User dooes not exist", status.HTTP_404_NOT_FOUND)
    else:
        return user.id


def filter_msgs(user_1: str, user_2: str):
    msgs_obj = Message.objects.filter(
        (Q(sender=user_1) & Q(reciever=user_2))
        | (Q(sender=user_2) & Q(reciever=user_1))
    ).order_by("id")
    if not msgs_obj.count():
        raise ChatApiCustomException(
            "No messages between those Users", status.HTTP_200_OK
        )
    return msgs_obj
