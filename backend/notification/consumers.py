from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser
from rest_framework.authtoken.models import Token

class NotificationConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user_from = self.scope["user"]
        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        if user_from.is_authenticated:
            self.room_group_name = f"user_{user_from.id}"
            await self.channel_layer.group_add(self.room_group_name, self.channel_name)
            await self.accept()
        else:
            await self.close()

    # @staticmethod
    # def authenticate_user(token):
    #     try:
    #         return Token.objects.get(key=token).user
    #     except Token.DoesNotExist:
    #         return None

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send_json(event["data"])

    async def badge_update(self, event):
        await self.send_json(event["data"])
