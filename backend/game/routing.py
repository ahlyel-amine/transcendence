# routing.py
from django.urls import path
from .GameConsumer import GameConsumer
from .MatchmakingConsumer import MatchmakingConsumer

websocket_urlpatterns = [
  path('ws/game/<str:game_id>/', GameConsumer.as_asgi()),
  path('ws/matchmaking/<str:game_mode>/', MatchmakingConsumer.as_asgi())
]