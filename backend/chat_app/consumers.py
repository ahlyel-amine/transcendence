from asgiref.sync import sync_to_async
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser

from profiles.models import Profile

from .models import Message
from datetime import datetime

class ChatConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):

        user = self.scope["user"]
        if isinstance(user, AnonymousUser):
            await self.close(4001)
            return

        user_to_username = self.scope["url_route"]["kwargs"]["username"]
        try:
            user_to = await Profile.objects.aget(user__username=user_to_username)
            user_to_id = await self.get_user_id_from_profile(user_to)
            
            if await self.usersAreSame(user.id, user_to_id):
                await self.close(code=4000)
                return
        except Profile.DoesNotExist:
            await self.close(code=4002)
            return
            
        user_ids = [int(user.id), int(user_to_id)]
        user_ids = sorted(user_ids)
        self.room_group_name = f"chat_{user_ids[0]}-{user_ids[1]}"
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        self.sender = await Profile.objects.aget(user=user)
        self.receiver = user_to
        print(f"[*] {self.sender} connected to {self.receiver}", flush=True)
        await self.accept()

        
    @database_sync_to_async
    def get_user_id_from_profile(self, profile):
        return profile.user.id

    async def receive_json(self, content):
        content_type = content.get("type")
        print(f"[*] Received message: {content} from {self.sender} to {self.receiver}", flush=True)
        if content_type == "chat_message":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "chat_message",
                    "message": content.get("message"),
                    "sender": await self.get_username_from_profile(self.sender),
                    "receiver": await self.get_username_from_profile(self.receiver),
                },
            )
            await self.save_message_to_db(self.sender, self.receiver, content.get("message"))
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
        sender = event["sender"]
        receiver = event["receiver"]
        await self.send_json(
            {
                "type": "chat_message",
                "content": message,
                "sender": sender,
                "receiver": receiver,
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "is_read": False,
            }
        )
        

    @sync_to_async
    def usersAreSame(self, sender_id, reciever_id):
        return str(sender_id) == str(reciever_id)

    @database_sync_to_async
    def get_username_from_profile(self, profile):
        return profile.user.username

    @database_sync_to_async
    def save_message_to_db(self, sender, reciever, message):
        chat_obj = Message.objects.create(
            sender=sender, reciever=reciever, content=message
        )
        return chat_obj
