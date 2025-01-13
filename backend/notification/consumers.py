from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser
from asgiref.sync import sync_to_async

class NotificationConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):

        user_from = self.scope["user"]
        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        get_user = lambda profile: profile.user  # noqa
        get_user_id = lambda profile: profile.user.id  # noqa
        user_from_obj = await sync_to_async(get_user)(user_from)
        user_from_id = await sync_to_async(get_user_id)(user_from)
        if user_from and user_from_obj.is_authenticated:
            self.room_group_name = f"user_{user_from_id}"
            print(self.room_group_name, user_from)
            await self.channel_layer.group_add(self.room_group_name, self.channel_name)
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send_json(event["data"])

    async def badge_update(self, event):
        await self.send_json(event["data"])
