from rest_framework import viewsets
from django.db.models import Q
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Game
from .serializer import MatchHistorySerializer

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

