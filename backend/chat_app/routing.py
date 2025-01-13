from django.urls import path, re_path

from .consumers import ChatConsumer

from notification.consumers import NotificationConsumer

websocket_urlpatterns = [
    path("ws/notifications/", NotificationConsumer.as_asgi()),
    path("ws/chat/<int:id>/", ChatConsumer.as_asgi()),
]
