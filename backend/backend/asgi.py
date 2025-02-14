"""
ASGI config for chat app.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.0/howto/deployment/asgi/
"""

import os
import django
from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
from chat_app.middleware import AlwaysAuthMiddleware
from chat_app import routing as chat_app_routing
from notification import routing as notifications_routing
from django.core.asgi import get_asgi_application
from channels.generic.websocket import AsyncWebsocketConsumer
from django.urls import re_path

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.config.dev")
django.setup()

class DefaultConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.close()

application = ProtocolTypeRouter(
    {
        "http": get_asgi_application(),
        "websocket": 
        AllowedHostsOriginValidator(
            AuthMiddlewareStack(
                AlwaysAuthMiddleware(
                    URLRouter(
                        chat_app_routing.websocket_urlpatterns
                    + notifications_routing.websocket_urlpatterns
                    + [re_path(r"^.*$", DefaultConsumer.as_asgi())])
                )
            )
        ),
    }
)
