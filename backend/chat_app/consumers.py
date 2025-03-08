from asgiref.sync import sync_to_async
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser

from profiles.models import Profile

from .models import Message


class ChatConsumer(AsyncJsonWebsocketConsumer):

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
            user_to = self.scope["url_route"]["kwargs"]["id"]
            if await self.usersAreSame(user_from_id, user_to):
                await self.close(code=4000)
                return
            user_ids = [int(user_from_id), int(user_to)]
            user_ids = sorted(user_ids)
            self.room_group_name = f"chat_{user_ids[0]}-{user_ids[1]}"
            await self.channel_layer.group_add(self.room_group_name, self.channel_name)
            await self.accept()
        else:
            await self.close()

    async def receive_json(self, content):
        content_type = content.get("type")
        if content_type == "chat_message":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "message": content.get("message"),
                },
            )
        else:
            pass

    async def disconnect(self, code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(
                self.room_group_name, self.channel_name
            )
        else:
            print("[*] Unknown connection ", code)

    async def chat_message(self, event):
        message = event["message"]
        sender = self.scope["user"]

        recieve_user = await database_sync_to_async(
            Profile.objects.select_related("user").get
        )(id=self.scope["url_route"]["kwargs"]["id"])
        await self.send_json(
            {
                "type": "chat_message",
                "message": message,
            }
        )
        await self.save_message_to_db(sender, recieve_user, message)

    @sync_to_async
    def usersAreSame(self, sender_id, reciever_id):
        return str(sender_id) == str(reciever_id)

    @database_sync_to_async
    def save_message_to_db(self, sender, reciever, message):
        chat_obj = Message.objects.create(
            sender=sender, reciever=reciever, content=message
        )
        return chat_obj
