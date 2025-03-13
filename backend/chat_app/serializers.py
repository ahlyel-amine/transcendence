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
    class Meta:
        model = Message
        fields = "__all__"
        extra_kwargs = {"sender": {"read_only": True}, "reciever": {"read_only": True}}


class LastMessageSerializer(serializers.Serializer):
    content = serializers.CharField()
    timestamp = serializers.DateTimeField()
    sender_id = serializers.IntegerField()
    is_blocked = serializers.BooleanField()

class ChatPartnerSerializer(serializers.Serializer):
    username = serializers.CharField()
    avatar = serializers.CharField()
    last_message = LastMessageSerializer()