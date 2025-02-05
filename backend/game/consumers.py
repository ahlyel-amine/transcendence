import json
import asyncio
from profiles.models import MatchHistory, Stats
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .PingPongGame import PingPongGame
from datetime import datetime
from asyncio import Queue
# from uuid import uuid4
from .models import Game, GameStat
from asgiref.sync import sync_to_async
from channels.db import database_sync_to_async

games = {}

class GameConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        # TODO: change this with user from auth context
        self.user_id = int(self.scope["query_string"].decode("utf-8").split("=")[1])
        # self.user_id = self.scope["user"].id

        self.game_id = self.scope["url_route"]["kwargs"]["game_id"]
        if not self.user_id or not self.game_id:
            print("[CLOSING] User_id and game_id are required")
            await self.close()
            return

        print("User with id = ", self.user_id, " trying to connect to game with id = ", self.game_id)

        game = await sync_to_async(Game.objects.get)(id=self.game_id)

        # Game not found
        if not game:
            print("[CLOSING] Game not found")
            await self.close(403)
            return

        # Game already finished
        if game.is_finished:
            print("[CLOSING] Game already finished")
            await self.accept()
            stat_p1 = await sync_to_async(GameStat.objects.get)(game_id=self.game_id, player=game.player_1_id)
            stat_p2 = await sync_to_async(GameStat.objects.get)(game_id=self.game_id, player=game.player_2_id)
            await self.score_update({"scores": {"player1": stat_p1.points_scored, "player2": stat_p2.points_scored}})
            await self.send(json.dumps({"status": "error", "message": "Game already finished"}))
            # TODO: Maybe show the game result
            await self.close()
            return

        # User is not part of the game (Maybe handle spectators)
        if game.player_1_id != self.user_id and game.player_2_id != self.user_id:
            print("[CLOSING] User is not part of the game")
            await self.close(403)
            return

        self.room_name = "game_" + self.game_id
        self.room_group_name = f"game_{self.room_name}"

        await self.accept()

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        print(f"User {self.user_id} connected to game")

        # Check if in memory game doesn't exist
        if not games.get(self.game_id):
            self.game = PingPongGame(game.player_1_id, game.player_2_id, self)
            self.game.set_player_state(self.user_id, True);
            games[self.game_id] = self.game
            print(f"On user {self.user_id} creating game {self.game_id}")
            await self.game_message({"message": "Waiting for the player"})
            await self.send_which_player()
            return

        self.game = games[self.game_id]
        self.game.set_player_state(self.user_id, True);
        await self.send_which_player()

        # Check if the game is already running
        if self.game.game_state == "playing":
            await self.send_scores()
            return

        if self.game.player_state["player1"] and self.game.player_state["player2"]:
            self.game.game_state = "playing"
            game.is_started = True
            await sync_to_async(game.save)()
            asyncio.create_task(self.game_loop())


    async def disconnect(self, close_code):
        if self.user_id:
            print("User", self.user_id, "disconnected from game")
        else:
            print("Disconnected from the game")

        if hasattr(self, "game"):
            self.game.set_player_state(self.user_id, False)

            # What to do when both disconnected

            # if not self.game.player_state["player1"] and not self.game.player_state["player2"]:
            #     await self.channel_layer.group_discard(
            #         self.room_group_name,
            #         self.channel_name
            #     )

        # if hasattr(self, "room_group_name") and hasattr(self, "channel_name"):
        #     await self.channel_layer.group_discard(
        #         self.room_group_name,
        #         self.channel_name
        #     )

    async def receive(self, text_data):
        """Handles incoming data from the client."""
        data = json.loads(text_data)
        action = data.get('action')

        if action == 'move_paddle' and hasattr(self, "game"):
            player = self.game.id_to_player.get(self.user_id)
            axis = data.get('axis')

            if player and axis in [-1, 0, 1]:
                self.game.move_paddle(player, axis)

    async def game_loop(self):
        print("Game loop started / user_id = ", self.user_id)

        try:
            while self.game.game_state == 'playing':
                self.game.update()
                await self.send_game_state()
                await asyncio.sleep(1 / 60)
        except asyncio.CancelledError:
            print("Game loop was cancelled.")
        except Exception as e:
            print(f"Error in game loop: {e}")
        
        print("Game loop ended")

    async def send_game_state(self):
        """Sends the current game state to the clients."""
        try:
            game_state = {
                'ball_position': self.game.ball_position,
                'ball_velocity': self.game.ball_velocity,
                'paddles': self.game.paddles,
            }

            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'game_update',
                    'game_state': game_state,
                }
            )
        except Exception as e:
            print(f"Error in send_game_state: {e}")

    @database_sync_to_async
    def announce_winner(self):
        """Announces the winner of the game."""
        print("Announcing winner...")
        game = Game.objects.get(id=self.game_id)

        if self.game.scores['player1'] > self.game.scores['player2']:
            game.winner_id = self.game.player1_id
            game.loser_id = self.game.player2_id
        else:
            game.winner_id = self.game.player2_id
            game.loser_id = self.game.player1_id

        # Update the game in db
        game.is_finished = True
        game.end_time = datetime.now()
        game.save()

        # Set the Game stat
        GameStat.objects.create(game_id=self.game_id, player_id=self.game.player1_id, points_scored=self.game.scores['player1'], role="Attacker")
        GameStat.objects.create(game_id=self.game_id, player_id=self.game.player2_id, points_scored=self.game.scores['player2'], role="Defender")

        self.handle_game_result(game)

        return game


    def handle_game_result(self, game: Game):
        print("handling result...")

        game_result = f"{self.game.scores['player1']} : {self.game.scores['player2']}"

        MatchHistory.objects.create(user_id=game.player_1_id, game=game, is_winner=(game.winner == game.player_1), result=game_result)
        MatchHistory.objects.create(user_id=game.player_2_id, game=game, is_winner=(game.winner == game.player_2), result=game_result)

        player1_stats = Stats.objects.get(user_id=game.player_1_id)
        player1_stats.wins += 1 if game.winner == game.player_1 else 0
        player1_stats.losses += 1 if game.winner == game.player_2 else 0
        player1_stats.save()

        player2_stats = Stats.objects.get(user_id=game.player_2_id)
        player2_stats.wins += 1 if game.winner == game.player_2 else 0
        player2_stats.losses += 1 if game.winner == game.player_1 else 0
        player2_stats.save()
        
        if game.game_type == "Unranked":
            winner = game.winner
            # +50 xp
            winner.xp += 50
            winner.save()
            pass
        elif game.game_type == "Ranked":

            pass
        elif game.game_type == "Tournament":
            pass
    
    async def send_game_over(self, game: Game):
        """Sends the game over data to the clients."""

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'game_over',
                'game': game,
            }
        )
    
    async def game_over(self, event):
        game = event['game']
        if game.game_type == "Unranked":
            you_won = self.user_id == game.winner_id
            await self.send(json.dumps({
                'game_over': True,
                'type': 'game_over',
                'game_type': game.game_type,
                'you_won': you_won,
                'added_xp': 50 if you_won else 0
            }))
        elif game.game_type == "Ranked":
            pass
        elif game.game_type == "Tournament":
            pass

        # if self.game_id in games:
        #     games.pop(self.game_id)
        # print("games:", games)
        # games.pop(int(self.game_id))
        # games.keys
        await self.close()


    async def send_scores(self):
        """Sends the current scores to the clients."""

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'score_update',
                'scores': self.game.scores,
            }
        )
    
    async def send_which_player(self):
        """Sends the player number to the clients."""
        player = self.game.id_to_player.get(self.user_id)
        await self.send(json.dumps({
            'type': 'whoami',
            "youare": player
        }))
    
    async def send_timer(self):
        """Sends the current timer to the clients."""

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'timer_update',
                'timer': self.game.timer,
            }
        )
    
    async def timer_update(self, event):
        """Receives the timer update from the server and sends it to the client."""
        await self.send(json.dumps({
            'type': 'timer_update',
            'timer': event['timer']
        }))

    async def game_message(self, event):
        message = event['message']
        await self.send(text_data=json.dumps({
            'message': message,
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }))

    async def game_update(self, event):
        """Receives the game state from the server and sends it to the client."""
        await self.send(text_data=json.dumps({
            'type': 'game_update',
            'game_state': event['game_state']
        }))

    async def score_update(self, event):
        """Receives the score update from the server and sends it to the client."""
        await self.send(text_data=json.dumps({
            'type': 'score_update',
            'scores': event['scores']
        }))


# Queues for normal games and tournaments
normal_game_queue = Queue()
connected_ids = []
# tournament_queue = []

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
        if not self.user_id or self.game_mode not in ["normal", "tournament"]:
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
            elif self.game_mode == "tournament":
                pass
                # self.remove_from_tournament_queue()

    async def matchmake(self):
        if self.game_mode == "normal":
            await self.handle_normal_game()
        elif self.game_mode == "tournament":
            await self.send(json.dumps({"status": "error", "message": "Tournament mode is not implemented yet"}))
            connected_ids.remove(self.user_id)
            await self.close()
            # await self.handle_tournament()


    # async def receive(self, text_data):
    #     data = json.loads(text_data)
    #     mode = data.get("mode")
        
    #     if mode == "normal":
    #         self.game_mode = "normal"
    #         await self.handle_normal_game()
    #     elif mode == "tournament":
    #         self.game_mode = "tournament"
    #         await self.handle_tournament()

    async def handle_normal_game(self):
        if normal_game_queue.empty():
            # Add user to the queue
            await normal_game_queue.put(self)
            await self.send(json.dumps({"status": "waiting"}))
        else:
            # Match the user with another player
            other_user = await normal_game_queue.get()

            # Create the game
            game = await sync_to_async(Game.objects.create)(player_1_id=self.user_id, player_2_id=other_user.user_id)
            game_id = game.id
            await sync_to_async(game.save)()

            # Notify both users
            await self.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/game/remote/{game_id}"}))
            await other_user.send(json.dumps({"status": "matched", "game_id": game_id, "url": f"/game/remote/{game_id}"}))

    # async def handle_tournament(self):
    #     # Add user to the tournament queue
    #     tournament_queue.append(self)
    #     await self.send(json.dumps({"status": "waiting", "queue_size": len(tournament_queue)}))

    #     if len(tournament_queue) >= 8:
    #         # Create a tournament bracket
    #         await self.create_tournament()

    # async def create_tournament(self):
    #     players = tournament_queue[:8]
    #     del tournament_queue[:8]  # Remove the first 8 players from the queue
    #     tournament_id = str(uuid4())

    #     games = []
    #     for i in range(0, 8, 2):
    #         game_id = str(uuid4())
    #         games.append(game_id)

    #         # Notify players
    #         await players[i].send(json.dumps({"status": "matched", "game_id": game_id, "tournament_id": tournament_id, "url": f"/game/remote/{game_id}"}))
    #         await players[i + 1].send(json.dumps({"status": "matched", "game_id": game_id, "tournament_id": tournament_id, "url": f"/game/remote/{game_id}"}))

    async def remove_from_queue(self, queue):
        new_queue = Queue()
        while not queue.empty():
            player = await queue.get()
            if player != self:
                await new_queue.put(player)
        while not new_queue.empty():
            await queue.put(await new_queue.get())

    # def remove_from_tournament_queue(self):
    #     if self in tournament_queue:
    #         tournament_queue.remove(self)
