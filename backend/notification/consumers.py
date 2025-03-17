from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser
from rest_framework.authtoken.models import Token
from profiles.models import User
from game.MatchmakingConsumer import create_game_and_notify_group
from notification.models import Notification
from channels.db import database_sync_to_async
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

user_game_invites = {}
user_states = {}

@database_sync_to_async
def notif_game_invite(user_to, user_from):
    try:
        user_from = User.objects.get(username=user_from)
        notification_message = (
            f"{user_from.username} has invited you to a game."
        )
        notification = Notification.objects.create(
            user=user_from,
            title="game invite",
            message=notification_message,
            friend=user_to,
            type="game_invite",
        )
        user_to = User.objects.get(username=user_to)
        notification.save()
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"user_{user_to.id}",
            {
                "type": "send_notification",
                "data": {
                    "id": notification.id,
                    "title": "Game Invite",
                    "message": notification_message,
                    "friend": user_from.username,
                    "is_read": False,
                    "type": "game_invite",
                },
            },
        )

    except User.DoesNotExist:
        return    
    
class NotificationConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user_from = self.scope["user"]
        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        if user_from.is_authenticated:
            self.room_group_name = f"user_{user_from.id}"
            await self.channel_layer.group_add(self.room_group_name, self.channel_name)
            user_states[user_from.username] = "online"
            await self.accept()
        else:
            await self.close()
    
    async def receive_json(self, content):
        user = self.scope["user"]
        user_from = user.username

        # TODO : check blocked users
        if content["type"] == "game_invite":
            user_invited = content["user_to"]
            if user_from in user_game_invites:
                if user_invited in user_game_invites[user_from]:
                    await self.send_json({"error": "already_invited"})        
                    return
                user_game_invites[user_from].append(user_invited)
            else:
                user_game_invites[user_from] = [user_invited]
            await self.channel_layer.group_add(f"invites_{user_from}", self.channel_name)
            await notif_game_invite(user_invited, user_from)

        elif content["type"] == "game_accept":
            user_accepted = content["user_to"]
            if user_accepted in user_game_invites:
                if user_from in user_game_invites[user_accepted]:
                    await self.channel_layer.group_add(f"invites_{user_accepted}", self.channel_name)
                    try:
                        user_accepted = await User.objects.aget(username=user_accepted)
                        user_accepter = await User.objects.aget(username=user_from)
                        await create_game_and_notify_group(user_accepter.id, user_accepted.id, f"invites_{user_accepted.username}", "Unranked")
                        del user_game_invites[user_accepted.username]
                    except User.DoesNotExist:
                        return
            else:
                await self.send_json({"error": "no_invite"})

    async def disconnect(self, close_code):
        user = self.scope["user"]
        if isinstance(user, AnonymousUser):
            return
        if user.username in user_game_invites:
            del user_game_invites[user.username]
        for key, value in user_game_invites.items():
            if user.username in value:
                value.remove(user.username)
                if not value:
                    del user_game_invites[key]
        if user.username in user_states:
            del user_states[user.username]
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send_json(event["data"])

    async def game_matched(self, event):
        await self.send(json.dumps({
            "status": "matched",
            "game_id": event["game_id"],
            "url": f"/game/remote/{event['game_id']}"
        }))
