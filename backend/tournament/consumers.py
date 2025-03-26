import random
from profiles.models import Profile
from game.models import Game
from game.MatchmakingConsumer import create_game_and_notify_group
from channels.generic.websocket import AsyncJsonWebsocketConsumer
import json
from asgiref.sync import async_to_sync
from .models import Tournament, Bracket
from channels.db import database_sync_to_async
from django.db.models import Q
from django.contrib.auth.models import AnonymousUser
from channels.layers import get_channel_layer
from threading import Timer, Lock
from datetime import datetime, timedelta
from .consts import timeout_after_seconds
from django.contrib.auth.models import AnonymousUser

tourny_connected_ids = []
timeout_tasks = {}
mutex = Lock()

@database_sync_to_async
def set_tournament_finished(final_bracket: Bracket, tournament: Tournament):
    tournament.winner = final_bracket.winner
    tournament.end_time = datetime.now()
    tournament.is_finished = True
    final_bracket.winner.xp += 120 # TODO: Change this to a constant
    tournament.save()

@database_sync_to_async
def promote_player(player: Profile, bracket: Bracket):
    if bracket.player_1 == None:
        bracket.player_1 = player
    else:
        bracket.player_2 = player
    
    if bracket.player_1 and bracket.player_2:
        bracket.state = "Ready"
        bracket.timeout_time = datetime.now() + timedelta(seconds=timeout_after_seconds)
    bracket.save()

@database_sync_to_async
def promote_winner(game_id, tourn_id):

    game = Game.objects.get(id=game_id)
    bracket = Bracket.objects.get(game=game, tournament_id=tourn_id)
    tournament: Tournament = bracket.tournament

    if bracket.state == "Finished":
        return

    bracket.state = "Finished"
    bracket.winner = game.winner
    bracket.save()

    parent_bracket = bracket.parent_bracket

    if parent_bracket:
        async_to_sync(promote_player)(game.winner, parent_bracket)
    else:
        async_to_sync(set_tournament_finished)(bracket, tournament)

@database_sync_to_async
def update_timeout_bracket(bracket: Bracket):
    bracket.state = "Finished"

    p1_ready = bracket.player_1_ready
    p2_ready = bracket.player_2_ready

    if p1_ready:
        bracket.winner = bracket.player_1
    if p2_ready:
        bracket.winner = bracket.player_2
    
    if not p1_ready and not p2_ready:
        bracket.winner = random.choice([bracket.player_1, bracket.player_2])
    
    bracket.save()
    return bracket.parent_bracket

@database_sync_to_async
def get_brackets(tournament_id):
    out = []
    brackets = Bracket.objects.filter(tournament_id=tournament_id)

    for bracket in brackets:
        out.append(bracket.get_view())

    return out

async def send_brackets_to_all(tournament_id):
    brackets = await get_brackets(tournament_id)
    await get_channel_layer().group_send(
        f"tournament_{tournament_id}",
        {
            "type": "brackets_update",
            "brackets": brackets
        }
    )

async def game_finished(game_id, tourn_id):
    await promote_winner(game_id, tourn_id)
    await send_brackets_to_all(tourn_id)

# def timeout_bracket(bracket_id):
#     print("[TIMEOUT] timeouting bracket ", bracket_id)
#     bracket = await Bracket.objects.aget(id=bracket_id)

#     if bracket.player_1_ready and bracket.player_2_ready:
#         print("[GOOD] both players are ready no need to timeout")
#         return

#     if bracket.state != "Ready":
#         print("[UNEXPECTED] Timeout called on a non-ready bracket")
#         return

#     parent = await update_timeout_bracket(bracket)

#     if parent:
#         await promote_player(bracket.winner, parent)
#     else:
#         await set_tournament_finished(bracket, bracket.tournament)

#     print("[TIMEOUT] TIMEOUTED BRACKET ", bracket_id)
#     await send_brackets_to_all(bracket.tournament_id)


# Timeout Logic
def timeout_bracket(bracket_id):
    print("[TIMEOUT] timeouting bracket ", bracket_id)
    bracket = Bracket.objects.get(id=bracket_id)

    if bracket.player_1_ready and bracket.player_2_ready:
        print("[GOOD] both players are ready no need to timeout")
        return

    if bracket.state != "Ready":
        print("[UNEXPECTED] Timeout called on a non-ready bracket")
        return

    mutex.acquire()

    parent = async_to_sync(update_timeout_bracket)(bracket)

    if parent:
        async_to_sync(promote_player)(bracket.winner, parent)
    else:
        async_to_sync(set_tournament_finished)(bracket, bracket.tournament)

    mutex.release()

    print("[TIMEOUT] TIMEOUTED BRACKET ", bracket_id)
    async_to_sync(send_brackets_to_all)(bracket.tournament_id)

def start_timeout(bracket_id: int):
    print("[TIMEOUT] Starting timeout for bracket ", bracket_id)
    if bracket_id in timeout_tasks:
        print("[UNEXPECTED] Timeout task already exists")
        return;
    # await set_timeout(timeout_after_seconds, timeout_bracket, bracket_id)
    Timer(timeout_after_seconds, timeout_bracket, [bracket_id]).start()
    timeout_tasks[bracket_id] = True;
    # timeout_tasks[bracket_id] = asyncio.create_task(set_timeout(timeout_after_seconds, timeout_bracket, bracket_id))

# async def cancel_timeout(bracket_id: int):
#     if bracket_id in timeout_tasks:
#         # timeout_tasks[bracket_id].cancel()
#         del timeout_tasks[bracket_id]
#     else:
#         print("[UNEXPECTED] Timeout task not found")


class TournamentConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.connected = False

        user_from = self.scope["user"]

        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return

        if not user_from.is_authenticated:
            await self.close()
        self.user_id = user_from.id

        print("[TOURNAMENT] user trying to connect = ", self.user_id)

        self.tourn_id = self.scope["url_route"]["kwargs"]["tourn_id"]

        # Check if the tournament id is valid
        if not self.tourn_id.isnumeric():
            print("[CLOSING] game_id must be a number")
            await self.accept_error_and_close("tournament_id is not valid")
            return

        if not self.user_id or not self.tourn_id:
            print("[CLOSING] User_id and tourn_id are required")
            await self.accept_error_and_close("User_id and tourn_id are required")
            return
        
        try:
            tournament = await Tournament.objects.aget(id=self.tourn_id)
        except Tournament.DoesNotExist:
            print("[CLOSING] Tournament not found")
            await self.accept_error_and_close("Tournament does not exist")
            return

        await self.accept()

        self.connected = True

        self.room_group_name = f"tournament_{self.tourn_id}"
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        if self.user_id in tourny_connected_ids:
            await self.send(json.dumps({"status": "error", "message": "User is already connected"}))
            return await self.close()

        tourny_connected_ids.append(self.user_id)

        await self.send_brackets_update(tournament)

    async def brackets_update(self, event):
        await self.send(json.dumps({
            "type": "brackets_update",
            "brackets": event["brackets"]
        }))

    async def send_brackets_update(self, tournament: Tournament):
        brackets = await get_brackets(tournament)
        await self.send(json.dumps({
            "type": "brackets_update",
            "brackets": brackets
        }))
    

    async def receive(self, text_data):
        data = json.loads(text_data)
        action = data.get("action")
        if action == "Ready":
            readyBracket: Bracket = await self.ready()
            if readyBracket:

                bracket_group_name = "tournament_" + str(self.tourn_id) + "_bracket_" + str(readyBracket.id)
                self.channel_layer.group_add(
                    bracket_group_name,
                    self.channel_name
                )
                # if both are ready
                if readyBracket.player_1_ready and readyBracket.player_2_ready:
                    readyBracket.state = "Playing"
                    # await cancel_timeout(readyBracket.id)

                    game = await create_game_and_notify_group(readyBracket.player_1_id, readyBracket.player_2_id, bracket_group_name, "Tournament")


                    tournament = await Tournament.objects.aget(id=self.tourn_id)

                    game.tournament = tournament
                    level_to_str = ["Final", "Semi-final", "Brackets"]
                    game.status = level_to_str[readyBracket.depth_level]
                    await game.asave()

                    readyBracket.game = game
                    readyBracket.tournament = tournament
                    await readyBracket.asave()

                await send_brackets_to_all(self.tourn_id)

    @database_sync_to_async
    def ready(self):
        queryBracket = Bracket.objects.filter(Q(player_1_id=self.user_id) | Q(player_2_id=self.user_id), tournament=self.tourn_id, state="Ready")
        if not queryBracket.exists():
            return None

        readyBracket = queryBracket.get()

        if queryBracket.exists():
            if readyBracket.player_1_id == int(self.user_id):
                readyBracket.player_1_ready = True
            else:
                readyBracket.player_2_ready = True
            readyBracket.save()
        else:
            print("[READY] User is not in a ready bracket")
            return None
        
        return readyBracket

    @database_sync_to_async
    def unreadyPlayer(self):
        queryBracket = Bracket.objects.filter(Q(player_1_id=self.user_id) | Q(player_2_id=self.user_id), tournament=self.tourn_id, state="Ready")


        if queryBracket.exists():
            readyBracket = queryBracket.get()
            if readyBracket.player_1_id == int(self.user_id):
                readyBracket.player_1_ready = False
            else:
                readyBracket.player_2_ready = False
            readyBracket.save()

    async def disconnect(self, close_code):
        if self.connected:
            if self.user_id in tourny_connected_ids:
                print("[DISCONNECTING] Removing user from connected list")
                tourny_connected_ids.remove(self.user_id)
                await self.unreadyPlayer()
                await send_brackets_to_all(self.tourn_id)

    async def accept_error_and_close(self, message):
        await self.accept()
        await self.send(json.dumps({"status": "error", "message": message}))
        await self.close()