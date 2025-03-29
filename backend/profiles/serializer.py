from django.contrib.auth.password_validation import validate_password
from profiles.models import Friendship, Profile, User
from rest_framework import serializers

    
class AvatarSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ["avatar"]

class LeaderboardSerializer(serializers.ModelSerializer):
    
    win_rate = serializers.SerializerMethodField(read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    avatar = serializers.CharField(source="avatar.url", read_only=True)
    xp_progress = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Profile
        fields = [
            "username",
            "avatar",
            "level",
            "xp",
            "win_rate",
            "xp_progress",
        ]

    def get_win_rate(self, obj):
        match_played = obj.user.stats.wins + obj.user.stats.losses
        if match_played == 0:
            return 0
        return obj.user.stats.wins / match_played

    def get_xp_progress(self, obj):
        return obj.xp_progress()

class ProfileSerializer(serializers.ModelSerializer):
    xp_progress = serializers.SerializerMethodField(read_only=True)
    xp_to_next_level = serializers.SerializerMethodField(
        read_only=True, source="self.xp_to_next_level"
    )
    level = serializers.IntegerField(read_only=True)
    rank = serializers.CharField(read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)
    win_streak = serializers.IntegerField(source="user.stats.win_streak", read_only=True)
    avatar = serializers.CharField(source="avatar.url", read_only=True)

    class Meta:
        model = Profile
        fields = [
            "display_name",
            "win_streak",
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
