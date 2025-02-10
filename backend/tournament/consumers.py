from game.models import Game
from game.MatchmakingConsumer import MatchmakingConsumer
from channels.generic.websocket import AsyncJsonWebsocketConsumer
import json
from asgiref.sync import sync_to_async
from .models import Tournament, Bracket
from channels.db import database_sync_to_async
from django.db.models import Q

tourny_connected_ids = []


class TournamentConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.connected = False

        # TODO: change this with user from auth context
        self.user_id = self.scope["query_string"].decode("utf-8").split("=")[1]
        if self.user_id == "null":
            await self.close()
            return

        print("[TOURNAMENT] user trying to connect = ", self.user_id)

        # self.user_id = self.scope["user"].id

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
        if action == "ready":
            readyBracket: Bracket = await self.ready()
            if readyBracket:

                bracket_group_name = "tournament_" + str(self.tourn_id) + "_bracket_" + str(readyBracket.id)
                self.channel_layer.group_add(
                    bracket_group_name,
                    self.channel_name
                )

                # if both are ready
                if readyBracket.player_1_ready and readyBracket.player_2_ready:
                    readyBracket.state = "playing"

                    game = await MatchmakingConsumer.create_game_and_notify_group(readyBracket.player_1_id, readyBracket.player_2_id, bracket_group_name, "Tournament")


                    tournament = await sync_to_async(Tournament.objects.get)(id=self.tourn_id)

                    game.tournament = tournament
                    # game.status = "semifinal"
                    await sync_to_async(game.save)()

                    readyBracket.game = game
                    readyBracket.tournament = tournament
                    await sync_to_async(readyBracket.save)()

                await self.send_brackets_to_all(self.tourn_id)

    @database_sync_to_async
    def ready(self):
        queryBracket = Bracket.objects.filter(Q(player_1_id=self.user_id) | Q(player_2_id=self.user_id), tournament=self.tourn_id, state="ready")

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
    def promote_winner(self, game_id, tourn_id):

        game = Game.objects.get(id=game_id)
        bracket = Bracket.objects.get(game=game, tournament_id=tourn_id)

        if bracket.state == "finished":
            return

        bracket.state = "finished"
        bracket.winner = game.winner
        bracket.save()

        parent_bracket = bracket.parent_bracket

        if parent_bracket:
            if parent_bracket.player_1 == None:
                parent_bracket.player_1 = game.winner
            else:
                parent_bracket.player_2 = game.winner
            
            if parent_bracket.player_1 and parent_bracket.player_2:
                parent_bracket.state = "ready"
                # TODO: timeout timer start here maybe ?

            parent_bracket.save()
        else:
            # TODO: handle tournament winner
            pass

    async def game_finished(self, event):
        game_id = event["game_id"]
        tourn_id = event["tourn_id"]
        await self.promote_winner(game_id, tourn_id)

        await self.send_brackets_to_all(tourn_id)

    async def disconnect(self, close_code):
        if self.connected:
            if self.user_id in tourny_connected_ids:
                print("[DISCONNECTING] Removing user from connected list")
                tourny_connected_ids.remove(self.user_id)

    async def accept_error_and_close(self, message):
        await self.accept()
        await self.send(json.dumps({"status": "error", "message": message}))
        await self.close()