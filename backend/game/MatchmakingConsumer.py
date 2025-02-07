import json
from asyncio import Queue
from tournament.models import Bracket, Tournament
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from asgiref.sync import sync_to_async
from .models import Game
from channels.db import database_sync_to_async
import math

normal_game_queue = Queue()
ranked_game_queue = Queue()
connected_ids = []
tournament_queue = []
tournament_size = 4

class MatchmakingConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.connected = False

        # TODO: change this with user from auth context
        self.user_id = self.scope["query_string"].decode("utf-8").split("=")[1]
        if self.user_id == "null":
            await self.close()
            return
        # self.user_id = self.scope["user"].id

        self.game_mode = self.scope["url_route"]["kwargs"]["game_mode"]
        print("user trying to connect = ", self.user_id)
        if not self.user_id or self.game_mode not in ["normal", "ranked", "tournament"]:
            return await self.close()
        
        await self.accept()

        if self.user_id in connected_ids:
            await self.send(json.dumps({"status": "error", "message": "User is already connected"}))
            return await self.close()
        
        self.connected = True

        connected_ids.append(self.user_id)
        await self.matchmake()



    async def disconnect(self, close_code):
        if self.connected:
            if self.user_id in connected_ids:
                connected_ids.remove(self.user_id)

            if self.game_mode == "normal":
                await self.remove_from_queue(normal_game_queue)
            elif self.game_mode == "ranked":
                await self.remove_from_queue(ranked_game_queue)
            elif self.game_mode == "tournament":
                self.remove_from_tournament_queue()
                if self.room_group_name:
                    await self.channel_layer.group_send(
                        self.room_group_name,
                        {
                            "type": "tournament_queue_update",
                        }
                    )

    async def matchmake(self):
        if self.game_mode == "normal":
            await self.handle_normal_game()
        elif self.game_mode == "ranked":
            await self.handle_ranked_game()
        elif self.game_mode == "tournament":
            await self.handle_tournament()


    # async def receive(self, text_data):
    #     data = json.loads(text_data)
    #     mode = data.get("mode")
        
    #     if mode == "normal":
    #         self.game_mode = "normal"
    #         await self.handle_normal_game()
    #     elif mode == "tournament":
    #         self.game_mode = "tournament"
    #         await self.handle_tournament()

    async def handle_game(self, queue, game_type):
        if queue.empty():
            # Add user to the queue
            await queue.put(self)
            await self.send(json.dumps({"status": "waiting"}))
        else:
            # Match the user with another player
            other_user = await queue.get()

            # Create the game
            game = await sync_to_async(Game.objects.create)(player_1_id=self.user_id, player_2_id=other_user.user_id, game_type=game_type)
            game_id = game.id
            await sync_to_async(game.save)()

            # Notify both users
            await self.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/game/remote/{game_id}"}))
            await other_user.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/game/remote/{game_id}"}))

    async def handle_normal_game(self):
        await self.handle_game(normal_game_queue, "Unranked")
    
    async def handle_ranked_game(self):
        await self.handle_game(ranked_game_queue, "Ranked")

    async def handle_tournament(self):
        print("Handling tournament")
        tournament_queue.append(self)

        self.room_name = "tournament_queue"
        self.room_group_name = "tournament_queue"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "tournament_queue_update",
            }
        )

        if len(tournament_queue) >= tournament_size:
            # Create a tournament bracket
            await self.create_tournament()
    
    async def tournament_queue_update(self, event):
        await self.send(json.dumps({"status": "waiting", "players_left": tournament_size - len(tournament_queue)}))

    @database_sync_to_async
    def create_tournament(self):
        players = tournament_queue[:tournament_size]
        del tournament_queue[:tournament_size]

        players_ids = [player.user_id for player in players]

        tournament = Tournament.objects.create(name="Test")
        tournament.players.set(players_ids)
        tournament.save()

        self.make_brackets(tournament, players_ids)

    def make_brackets(self, tournament: Tournament, players_ids: list[int]):

      finals = Bracket.objects.create(tournament=tournament, depth_level=0)

      self.recurse_make_tree(tournament, players_ids, finals, 1)

    def recurse_make_tree(self, tournament: Tournament, player_ids: list[int], parent_bracket: Bracket, level: int):
      """
      Recursively create the brackets for the tournament
      ```
             o          -- level 0
           // \\
         o       o      -- level 1
       // \\   // \\
      o     o o     o   -- level 2
      ```
      """
      if level >= math.log2(tournament_size) - 1:
        take_four = player_ids[:4]
        if len(take_four) != 4:
          print("[UNEXPECTED] take_four is not 4")
          return

        # TODO: figure out what to do with these ready brackets
        Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket, player_1_id=take_four[0], player_2_id=take_four[1], state=Bracket.READY)
        Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket, player_1_id=take_four[2], player_2_id=take_four[3], state=Bracket.READY)
        return

      left = Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket)
      right = Bracket.objects.create(tournament=tournament, depth_level=level, parent_bracket=parent_bracket)

      self.recurse_make_tree(tournament, player_ids, left, level + 1)
      self.recurse_make_tree(tournament, player_ids, right, level + 1)

    async def remove_from_queue(self, queue):
        new_queue = Queue()
        while not queue.empty():
            player = await queue.get()
            if player != self:
                await new_queue.put(player)
        while not new_queue.empty():
            await queue.put(await new_queue.get())

    def remove_from_tournament_queue(self):
        if self in tournament_queue:
            tournament_queue.remove(self)