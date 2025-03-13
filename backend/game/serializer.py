from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Game, GameStat, GameSettings
import string

class GameSettingsSerializer(serializers.ModelSerializer):
    lightOffsets = serializers.SerializerMethodField()
    light_x = serializers.DecimalField(max_digits=3, decimal_places=2, write_only=True)
    light_y = serializers.DecimalField(max_digits=3, decimal_places=2, write_only=True)
    light_z = serializers.DecimalField(max_digits=3, decimal_places=2, write_only=True)

    class Meta:
        model = GameSettings
        fields = [
            'player1_color',
            'player2_color',
            'lightOffsets',
            'pixel_size',
            'light_x',
            'light_y',
            'light_z'
        ]

    def get_lightOffsets(self, obj):
        return {
            'x': obj.light_x,
            'y': obj.light_y,
            'z': obj.light_z
        }

    def validate_light_x(self, value):
        if value < -2.0 or value > 2.0:
            raise serializers.ValidationError('Invalid light x value')
        return value
    def validate_light_y(self, value):
        if value < 1.0 or value > 2.0:
            raise serializers.ValidationError('Invalid light y value')
        return value
    def validate_light_z(self, value):
        if value < -1.0 or value > 1.0:
            raise serializers.ValidationError('Invalid light z value')
        return value
    def validate_pixel_size(self, value):
        if value < 1 or value > 10:
            raise serializers.ValidationError('Invalid pixel size')
        return value

    def validate_player1_color(self, value):
        if not value.startswith('#') or len(value) != 7 or not all(c in string.hexdigits for c in value[1:]):
            raise serializers.ValidationError('Invalid color')
        return value

class MatchHistorySerializer(serializers.ModelSerializer):
    player_1_avatar = serializers.SerializerMethodField()
    player_2_avatar = serializers.SerializerMethodField()
    player_1_username = serializers.CharField(source='player_1.user.username', read_only=True)
    player_2_username = serializers.CharField(source='player_2.user.username', read_only=True)
    player1_score = serializers.SerializerMethodField()
    player2_score = serializers.SerializerMethodField()
    time = serializers.DateTimeField(source='start_time')

    class Meta:
        model = Game
        fields = [
            "player_1_username",
            "player_2_username",
            "player_1_avatar",
            "player_2_avatar",
            "player1_score",
            "player2_score",
            "time"
            ]

    def get_player_1_avatar(self, obj):
        return obj.player_1.avatar.url if obj.player_1.avatar else None

    def get_player_2_avatar(self, obj):
        return obj.player_2.avatar.url if obj.player_2.avatar else None

    def get_player1_score(self, obj):
        return GameStat.objects.filter(game=obj, player=obj.player_1).first().points_scored if GameStat.objects.filter(game=obj, player=obj.player_1).exists() else 0

    def get_player2_score(self, obj):
        return GameStat.objects.filter(game=obj, player=obj.player_2).first().points_scored if GameStat.objects.filter(game=obj, player=obj.player_2).exists() else 0
