from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Game, GameStat

class MatchHistorySerializer(serializers.ModelSerializer):
    player_1_avatar = serializers.SerializerMethodField()
    player_2_avatar = serializers.SerializerMethodField()
    player1_score = serializers.SerializerMethodField()
    player2_score = serializers.SerializerMethodField()
    time = serializers.DateTimeField(source='start_time')

    class Meta:
        model = Game
        fields = ["player_1_avatar", "player_2_avatar", "player1_score", "player2_score", "time"]
    
    def get_player_1_avatar(self, obj):
        return obj.player_1.avatar.url if obj.player_1.avatar else None

    def get_player_2_avatar(self, obj):
        return obj.player_2.avatar.url if obj.player_2.avatar else None

    def get_player1_score(self, obj):
        return GameStat.objects.filter(game=obj, player=obj.player_1).first().points_scored if GameStat.objects.filter(game=obj, player=obj.player_1).exists() else 0

    def get_player2_score(self, obj):
        return GameStat.objects.filter(game=obj, player=obj.player_2).first().points_scored if GameStat.objects.filter(game=obj, player=obj.player_2).exists() else 0
