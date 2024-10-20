from chat_app.models import Message
from django.contrib.auth import get_user_model
from rest_framework import serializers


class UserGetSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ["first_name", "last_name", "email", "id"]
        extra_kwargs = {"id": {"read_only": True}}


class MessageGetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message()
        fields = "__all__"
        extra_kwargs = {"sender": {"read_only": True}, "reciever": {"read_only": True}}
