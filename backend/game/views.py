from rest_framework import viewsets
from django.db.models import Q
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Game
from .serializer import MatchHistorySerializer, GameSettingsSerializer
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema
from profiles.models import User


class MatchHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = MatchHistorySerializer
    
    def get_queryset(self):
        user = self.request.user.profile
        queryset = Game.objects.filter(Q(player_1=user) | Q(player_2=user))
        opponent_username = self.request.query_params.get('opponent', None)
        if opponent_username and opponent_username != self.request.user.username:
            queryset = queryset.filter(Q(player_1__user__username=opponent_username) | Q(player_2__user__username=opponent_username))
        return queryset.order_by('-start_time')
    
    @action(detail=False, methods=['get'])
    def history(self, request):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

class FriendMatchHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = MatchHistorySerializer
    queryset = Game.objects.all()

    @action(detail=False, methods=['get'])
    def user_match_history(self, request, username):
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
        queryset = self.get_queryset().filter(Q(player_1__user__username=username) | Q(player_2__user__username=username)).order_by('-start_time')
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

class GameSettingsView(APIView):
    serializer_class = GameSettingsSerializer

    def get(self, request):
        user = request.user.profile
        game_settings = user.gamesettings
        serializer = self.serializer_class(game_settings)
        return Response(serializer.data)

    @swagger_auto_schema(
        request_body=GameSettingsSerializer,
        responses={201: GameSettingsSerializer},
        operation_description="update game settings",
    )
    def patch(self, request):
        user = request.user.profile
        game_settings = user.gamesettings
        serializer = self.serializer_class(game_settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)