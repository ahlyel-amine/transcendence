import os
import django
django.setup()
from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
from custom_auth.middleware.socket import SocketAuthMiddleware
from chat_app import routing as chat_app_routing
from game import routing as game_routing
from tournament import routing as tournament_routing
from notification import routing as notifications_routing
from django.core.asgi import get_asgi_application
from channels.generic.websocket import AsyncWebsocketConsumer
from django.urls import re_path

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.config.production")

class DefaultConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.close()

application = ProtocolTypeRouter(
    {
        "http": get_asgi_application(),
        "websocket": 
        AllowedHostsOriginValidator(
            AuthMiddlewareStack(
                SocketAuthMiddleware(
                    URLRouter(
                    chat_app_routing.websocket_urlpatterns
                    + notifications_routing.websocket_urlpatterns
                    + game_routing.websocket_urlpatterns
                    + tournament_routing.websocket_urlpatterns
                    + [re_path(r"^.*$", DefaultConsumer.as_asgi())])
                )
            )
        ),
    }
)
