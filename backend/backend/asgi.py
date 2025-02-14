"""
ASGI config for chat app.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.0/howto/deployment/asgi/
"""

import os  # noqa

import django  # noqa

django.setup()  # noqa

from channels.auth import AuthMiddlewareStack  # noqa
from channels.routing import ProtocolTypeRouter, URLRouter  # noqa
from channels.security.websocket import AllowedHostsOriginValidator  # noqa
from chat_app.middleware import AlwaysAuthMiddleware  # noqa
from chat_app.routing import websocket_urlpatterns  # noqa
from game.routing import websocket_urlpatterns as game_websocket_urlpatterns
from tournament.routing import websocket_urlpatterns as tournament_websocket_urlpatterns
from django.core.asgi import get_asgi_application  # noqa

# os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.config.dev")

class DefaultConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.close()

application = ProtocolTypeRouter(
    {
        "http": application,
        "websocket": AllowedHostsOriginValidator(
            AuthMiddlewareStack(AlwaysAuthMiddleware(URLRouter(
                websocket_urlpatterns
                + game_websocket_urlpatterns
                + tournament_websocket_urlpatterns
            )))
        ),
    }
)
