from rest_framework import serializers

from .models import Message
from profiles.models import Profile


class UserGetSerializer(serializers.ModelSerializer):
    email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = Profile
        fields = ["display_name", "email", "id"]
        extra_kwargs = {"id": {"read_only": True}}


class MessageGetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = "__all__"
        extra_kwargs = {"sender": {"read_only": True}, "reciever": {"read_only": True}}
