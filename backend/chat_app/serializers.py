from rest_framework import serializers

from .models import Message
from profiles.models import Profile


class UserGetSerializer(serializers.ModelSerializer):
    email = serializers.CharField(source="user.email", read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Profile
        fields = ["display_name", "email", "username"]
        extra_kwargs = {"username": {"read_only": True}}


class MessageGetSerializer(serializers.ModelSerializer):
    sender = serializers.CharField(source="sender.user.username", read_only=True)
    reciever = serializers.CharField(source="reciever.user.username", read_only=True)
    class Meta:
        model = Message
        exclude = ["id"]


class LastMessageSerializer(serializers.Serializer):
    content = serializers.CharField()
    timestamp = serializers.DateTimeField()
    sender_id = serializers.IntegerField()
    is_blocked = serializers.BooleanField()

class ChatPartnerSerializer(serializers.Serializer):
    username = serializers.CharField()
    avatar = serializers.CharField()
    last_message = LastMessageSerializer()