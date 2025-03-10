import asyncio
import random
from profiles.models import Profile
from game.PingPongGame import set_timeout
from game.models import Game
from game.MatchmakingConsumer import MatchmakingConsumer
from channels.generic.websocket import AsyncJsonWebsocketConsumer
import json
from asgiref.sync import sync_to_async, async_to_sync
from .models import Tournament, Bracket
from channels.db import database_sync_to_async
from django.db.models import Q
from django.contrib.auth.models import AnonymousUser

tourny_connected_ids = []

timeout_after_seconds = 60
timeout_tasks = {}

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
        if not self.user_id or not self.tourn_id:
            print("[CLOSING] User_id and tourn_id are required")
            await self.accept_error_and_close("User_id and tourn_id are required")
            return
        
        try:
            tournament: Tournament = await sync_to_async(Tournament.objects.get)(id=self.tourn_id)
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

    @database_sync_to_async
    def get_brackets(self, tournament_id):
        out = []
        brackets = Bracket.objects.filter(tournament_id=tournament_id)

        for bracket in brackets:
            out.append(bracket.get_view())
        
        return out

    async def send_brackets_to_all(self, tournament_id):
        brackets = await self.get_brackets(tournament_id)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "brackets_update",
                "brackets": brackets
            }
        )
    
    async def brackets_update(self, event):
        await self.send(json.dumps({
            "type": "brackets_update",
            "brackets": event["brackets"]
        }))

    async def send_brackets_update(self, tournament: Tournament):
        brackets = await self.get_brackets(tournament)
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
                    # TODO: remove timeout

                    if readyBracket.id in timeout_tasks:
                        timeout_tasks[readyBracket.id].cancel()
                    else:
                        print("[UNEXPECTED] Timeout task not found")


                    game = await MatchmakingConsumer.create_game_and_notify_group(readyBracket.player_1_id, readyBracket.player_2_id, bracket_group_name, "Tournament")


                    tournament = await sync_to_async(Tournament.objects.get)(id=self.tourn_id)

                    game.tournament = tournament
                    level_to_str = ["Final", "Semi-final", "Brackets"]
                    game.status = level_to_str[readyBracket.depth_level]
                    await sync_to_async(game.save)()

                    readyBracket.game = game
                    readyBracket.tournament = tournament
                    await sync_to_async(readyBracket.save)()

                await self.send_brackets_to_all(self.tourn_id)

    @database_sync_to_async
    def ready(self):
        queryBracket = Bracket.objects.filter(Q(player_1_id=self.user_id) | Q(player_2_id=self.user_id), tournament=self.tourn_id, state="Ready")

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

    async def timeout_bracket(self, bracket_id):
        bracket = await sync_to_async(Bracket.objects.get)(id=bracket_id)

        if bracket.state != "Ready":
            print("[UNEXPECTED] Timeout called on a non-ready bracket")
            return
        
        bracket.state = "Finished"

        if bracket.player_1_ready:
            bracket.winner = bracket.player_1
        if bracket.player_2_ready:
            bracket.winner = bracket.player_2
        
        if not bracket.player_1_ready and not bracket.player_2_ready:
            bracket.winner = random.choice([bracket.player_1, bracket.player_2])
        
        bracket.save()

        parent = bracket.parent_bracket

        if parent:
            await self.promote_player(bracket.winner, parent)
        else:
            # TODO: handle tournament winner
            pass

        await self.send_brackets_to_all(bracket.tournament_id)

    @database_sync_to_async
    def promote_player(self, player: Profile, bracket: Bracket):
        if bracket.player_1 == None:
            bracket.player_1 = player
        else:
            bracket.player_2 = player
        
        if bracket.player_1 and bracket.player_2:
            bracket.state = "Ready"
            # TODO: use signal instead
            # timeout_tasks[bracket.id] = asyncio.create_task(set_timeout(timeout_after_seconds, self.timeout_bracket, bracket.id))

        bracket.save()

    @database_sync_to_async
    def promote_winner(self, game_id, tourn_id):

        game = Game.objects.get(id=game_id)
        bracket = Bracket.objects.get(game=game, tournament_id=tourn_id)

        if bracket.state == "Finished":
            return

        bracket.state = "Finished"
        bracket.winner = game.winner
        bracket.save()

        parent_bracket = bracket.parent_bracket

        if parent_bracket:
            async_to_sync(self.promote_player)(game.winner, parent_bracket)

            # if parent_bracket.player_1 == None:
            #     parent_bracket.player_1 = game.winner
            # else:
            #     parent_bracket.player_2 = game.winner
            
            # if parent_bracket.player_1 and parent_bracket.player_2:
            #     parent_bracket.state = "Ready"


            #     timeout_tasks[parent_bracket.id] = asyncio.create_task(set_timeout(timeout_after_seconds, self.timeout_bracket, parent_bracket.id))

            # parent_bracket.save()
        else:
            # TODO: handle tournament winner
            pass

    async def game_finished(self, event):
        game_id = event["game_id"]
        tourn_id = event["tourn_id"]
        await self.promote_winner(game_id, tourn_id)

        await self.send_brackets_to_all(tourn_id)
    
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

                await self.send_brackets_to_all(self.tourn_id)
                # Unready the user from any bracket

    async def accept_error_and_close(self, message):
        await self.accept()
        await self.send(json.dumps({"status": "error", "message": message}))
        await self.close()