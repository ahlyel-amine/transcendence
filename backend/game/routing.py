# routing.py
from django.urls import path
from .consumers import GameConsumer
from .consumers import MatchmakingConsumer

websocket_urlpatterns = [
  path('ws/game/<str:game_id>', GameConsumer.as_asgi()),
  path('ws/matchmaking/<str:game_mode>', MatchmakingConsumer.as_asgi())
]