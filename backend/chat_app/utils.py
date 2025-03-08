from django.db.models import Q
from rest_framework import status

from .models import Message


class ChatApiCustomException(Exception):
    def __init__(self, msg, error_code):
        super().__init__(msg)
        self.error_code = error_code


def check_request_id(request) -> str:
    request_id = request.query_params.get("user_id")
    if not request_id:
        raise ChatApiCustomException("User id is required", status.HTTP_400_BAD_REQUEST)
    return request_id, request.user.id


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
