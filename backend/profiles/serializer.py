from django.contrib.auth.password_validation import validate_password
from profiles.models import Friendship, MatchHistory, Profile, Stats, User
from rest_framework import serializers


class ProfileSerializer(serializers.ModelSerializer):
    xp_progress = serializers.SerializerMethodField(read_only=True)
    xp_to_next_level = serializers.SerializerMethodField(
        read_only=True, source="self.xp_to_next_level"
    )
    level = serializers.IntegerField(read_only=True)
    rank = serializers.CharField(read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    class Meta:
        model = Profile
        fields = [
            "display_name",
            "username",
            "avatar",
            "xp",
            "level",
            "rank",
            "xp_progress",
            "xp_to_next_level",
        ]

    def validate_display_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Display name cannot be empty")
        return value

    def get_xp_to_next_level(self, obj):
        return obj.xp_to_next_level()

    def get_xp_progress(self, obj):
        return obj.xp_progress()


class FriendshipSerializer(serializers.ModelSerializer):
    creator = serializers.CharField(source="creator.username", read_only=True)
    friend = serializers.CharField(source="friend.username", read_only=True)
    class Meta:
        model = Friendship
        fields = ["created", "creator", "friend"]

class StatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stats
        fields = ["user", "wins", "losses"]


class MatchHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MatchHistory
        fields = ["user", "game", "result", "date"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ("email", "username", "password", "password2")

    def validate(self, attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        if User.objects.filter(email=attrs["email"]).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return attrs

    def create(self, validated_data):
        user = User.objects.create(
            username=validated_data["username"], email=validated_data["email"]
        )
        user.is_active = False
        user.set_password(validated_data["password"])
        user.save()

        return user
