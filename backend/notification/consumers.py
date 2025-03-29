from game.models import Game
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.contrib.auth.models import AnonymousUser
from rest_framework.authtoken.models import Token
from profiles.models import User, Profile
from notification.models import Notification
from channels.db import database_sync_to_async
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

user_game_invites = {}

# STATES: offline (or Not exist), online, inQueue, playing
user_states = {}
online_stats = []
in_game_stats = []
in_queue_stats = []

async def in_game_check(username):
    if username in in_game_stats:
        return True
    return False

async def create_game_and_notify_group(player1_id, player2_id, group_name, game_type):
    game = await Game.objects.acreate(player_1_id=player1_id, player_2_id=player2_id, game_type=game_type)
    game_id = game.id
    await game.asave()

    print("Sending to Both players")
    # Notify both users
    await get_channel_layer().group_send(
        group_name,
        {
            "type": "game_matched",
            "game_id": game_id, 
        }
    )
    return game


def construct_stats()-> dict:
    stats_dict = {}
    for user in in_game_stats:
        if user not in stats_dict:
            stats_dict[user] = "inGame"
    for user in in_queue_stats:
        if user not in stats_dict:
            stats_dict[user] = "inQueue"
    for user in online_stats:
        if user not in stats_dict:
            stats_dict[user] = "online"
    return stats_dict

@database_sync_to_async
def set_stats(username: str, state: str):
    if state == "online":
        online_stats.append(username)
    elif state == "inQueue":
        in_queue_stats.append(username)
    elif state == "inGame":
        in_game_stats.append(username)
    stats_dict = construct_stats()
    notify_state_change(stats_dict)
    


    
@database_sync_to_async
def remove_stats(username: str, state: str):
    if state == "online":
        if username in online_stats: online_stats.remove(username)
        stats_dict = construct_stats()
        if username not in stats_dict:
            stats_dict[username] = "offline"
        notify_state_change(stats_dict)
    elif state == "inQueue":
        if username in in_queue_stats: in_queue_stats.remove(username)
        stats_dict = construct_stats()
        notify_state_change(stats_dict)
    elif state == "inGame":
        if username in in_game_stats: in_game_stats.remove(username)
        if username in in_queue_stats: in_queue_stats.remove(username)
        stats_dict = construct_stats()
        notify_state_change(stats_dict)
    
  

@database_sync_to_async
def set_user_state(username, state):
    user_states[username] = state
    notify_user_state_change(username, state)

def notify_state_change(users_stats):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        "notification",
        {
            "type": "update_stats",
            "data": users_stats
        },
    )

def notify_user_state_change(username, state):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        "notification",
        {
            "type": "send_notification",
            "data": {
                "title": "State Change",
                "message": f"{username} state has been changed to {state}",
                "new_state": state,
                "user": username,
                "is_read": False,
                "dont_show": True,
                "type": "state_change",
            },
        },
    )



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
            await self.channel_layer.group_add("notification", self.channel_name)
            await self.accept()
            await set_user_state(user_from.username, "online")
            await set_stats(user_from.username, "online")
        else:
            await self.close()
    
    async def receive_json(self, content):
        user = self.scope["user"]
        user_from = user.username

        # TODO : check blocked users
        if content["type"] == "game_invite":
            user_invited = content["user_to"]
            try:
                await Profile.objects.aget(user__username=user_invited)
            except Profile.DoesNotExist:
                await self.send_json({"error": "no_user"})
                return
            if user_from in user_game_invites:
                if user_invited in user_game_invites[user_from]:
                    await self.send_json({"type":"game_invite","error": f"{user_invited} already invited"})        
                    return
                user_game_invites[user_from].append(user_invited)
            else:
                user_game_invites[user_from] = [user_invited]
            await self.channel_layer.group_add(f"invites_{user_from}", self.channel_name)
            await notif_game_invite(user_invited, user_from)

        elif content["type"] == "game_accept":
            user_to = content["user_to"]
            if user_to in user_game_invites:
                if user_from in user_game_invites[user_to]:
                    await self.channel_layer.group_add(f"invites_{user_to}", self.channel_name)
                    try:
                        user_accepted = await Profile.objects.aget(user__username=user_to)
                        user_accepter = await Profile.objects.aget(user__username=user_from)
                        await create_game_and_notify_group(user_accepter.id, user_accepted.id, f"invites_{user_to}", "Unranked")
                        del user_game_invites[user_to]

                    except Profile.DoesNotExist:
                        await self.send_json({"type":"game_accept","error": "invalid profile"})
                        return
            else:
                await self.send_json({"type":"game_accept","error": "no invite for this profile"})
        elif content["type"] == "game_decline":
            user_to = content['user_to']
            if user_to in user_game_invites:
                if user_from in user_game_invites[user_to]:
                    del user_game_invites[user_to]
                    await self.send_json({"type":"game_decline","message": f"{user_from} has declined the game invite"})
                else:
                    await self.send_json({"type":"game_decline","error": "no invite for this profile"})
            else:
                await self.send_json({"type":"game_decline","error": "no invite for this profile"})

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
            await set_user_state(user.username, "offline")
        
        await remove_stats(user.username, "online")

        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send_json(event["data"])
    
    async def update_stats(self, event):
        """Handler for update_stats messages sent through the channel layer"""
        await self.send_json(event)

    async def game_matched(self, event):
        await self.send(json.dumps({
            "status": "matched",
            "game_id": event["game_id"],
            "url": f"/pimpon/game/remote/{event['game_id']}"
        }))
