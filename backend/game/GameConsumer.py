import json
import asyncio
from profiles.models import Stats
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .PingPongGame import PingPongGame
from datetime import datetime
from .models import Game, GameStat
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from tournament.consumers import game_finished
from notification.consumers import set_user_state, set_stats, remove_stats, in_game_check

games_lock = asyncio.Lock()
games = {}

class GameConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):

        self.connected = False

        user_from = self.scope["user"]

        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        if not user_from.is_authenticated:
            await self.close()
        self.username = user_from.username
        
        self.game_id = self.scope["url_route"]["kwargs"]["game_id"]
        if not self.username or not self.game_id:
            print("[CLOSING] username and game_id are required")
            await self.accept_error_and_close("username and game_id are required")
            return
        
        # if self.game_id is not a number
        if not self.game_id.isnumeric():
            print("[CLOSING] game_id must be a number")
            await self.accept_error_and_close("game_id is not valid")
            return

        print("User", self.username, "trying to connect to game with id =", self.game_id)

        try:
            game = await Game.objects.aget(id=self.game_id)
        except Game.DoesNotExist:
            print("[CLOSING] Game not found")
            await self.accept_error_and_close("Game does not exist")
            return

        # Game already finished
        if game.is_finished:
            print("[CLOSING] Game already finished")
            await self.accept()
            stat_p1 = await GameStat.objects.aget(game_id=self.game_id, player=game.player_1_id)
            stat_p2 = await GameStat.objects.aget(game_id=self.game_id, player=game.player_2_id)
            player_1_name, player_2_name = await self.get_players_display_names(game)
            await self.score_update({
                "scores": {"player1": stat_p1.points_scored, "player2": stat_p2.points_scored},
                "player_names": {"player1": player_1_name, "player2": player_2_name}
            })
            await self.send(json.dumps({"status": "error", "message": "Game already finished"}))
            await self.close()
            return

        # User is not part of the game (Maybe handle spectators)
        if not self.user_is_part_of_game(self.game_id, self.username):
            print("[CLOSING] User is not part of the game")
            await self.accept_error_and_close("You are not part of the game")
            return

        if await in_game_check(self.username):
            await self.accept_error_and_close("You are already connected to this game")
            return

        self.room_name = "game_" + self.game_id
        self.room_group_name = f"game_{self.room_name}"

        
        await self.accept()
        self.connected = True
        # await set_user_state(self.username, "playing")
        await set_stats(self.username, "inGame")
        # await set_stats(self.username, "inGame")

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        print(f"User {self.username} connected to game")

        # Check if in memory game doesn't exist
        await games_lock.acquire()

        if self.game_id not in games:
            # player_1_name, player_2_name = await self.get_players_display_names(game)
            # self.game = PingPongGame(game.player_1_id, game.player_2_id, (player_1_name, player_2_name), self)
            # self.game.set_player_state(self.username, True)
            # games[self.game_id] = self.game
            await self.create_memory_game(game)
            print(f"On user {self.username} creating game {self.game_id}")
            await self.game_message({"message": "Wait for the other player"})
            await self.send_which_player()
            await self.send_scores()
            games_lock.release()
            return
        games_lock.release()


        self.game = games[self.game_id]
        self.game.set_player_state(self.username, True)
        await self.send_which_player()
        await self.send_scores()

        # Check if the game is already running
        if self.game.game_state == "playing":
            await self.send_scores()
            return

        if self.game.player_state["player1"] and self.game.player_state["player2"]:
            self.game.game_state = "playing"
            game.is_started = True
            await game.asave()
            asyncio.create_task(self.game_loop())
        else:
            await self.game_message({"message": "Wait for the other player"})

    @database_sync_to_async
    def create_memory_game(self, game: Game):
        self.game = PingPongGame(game, self)
        self.game.set_player_state(self.username, True)
        games[self.game_id] = self.game
        
    async def accept_error_and_close(self, message):
        await self.accept()
        await self.send(json.dumps({"status": "error", "message": message}))
        await self.close()


    async def disconnect(self, close_code):
        
        if hasattr(self, "username"):
            if self.connected:
                print("User", self.username, "disconnected from game")

                # await set_user_state(self.username, "offline")
                await remove_stats(self.username, "inGame")

                if hasattr(self, "game_id"):
                    if self.game_id in games:
                        games[self.game_id].set_player_state(self.username, False)
        else:
            print("Disconnected from the game")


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
    
    @database_sync_to_async
    def user_is_part_of_game(self, game_id, username):
        return Game.objects.filter(id=game_id, player_1__user__username=username).exists() or Game.objects.filter(id=game_id, player_2__user__username=username).exists()

    async def receive(self, text_data):
        """Handles incoming data from the client."""
        data = json.loads(text_data)
        action = data.get('action')

        if action == 'move_paddle' and hasattr(self, "game"):
            player = self.game.username_to_player.get(self.username)
            axis = data.get('axis')
            steps = data.get('steps')

            if player and axis in [-1, 0, 1]:
                self.game.move_paddle(player, axis, True if steps else False)

    async def game_loop(self):
        print(f"Game loop started id = {self.game_id} / username = {self.username}")

        self.game.reset_round(1)

        delta = 1/24

        try:
            while self.game.game_state == 'playing':
                self.game.update(delta)
                await self.send_game_state()
                await asyncio.sleep(delta)

        except asyncio.CancelledError:
            print("Game loop was cancelled [", self.game_id, "]")
        except Exception as e:
            print(f"Error[game_id={self.game_id}] in game loop: {e}")
        print("Game loop ended for game", self.game_id)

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
    def get_players_display_names(self, game: Game):
        return game.player_1.display_name, game.player_2.display_name

    @database_sync_to_async
    def get_profile_username(self, profile):
        return profile.user.username

    async def send_game_over(self, game: Game):
        """Sends the game over data to the clients."""
        # Extract only the serializable data from the game object
        game_data = {
            'id': str(game.id),
            'winner_username': await self.get_profile_username(game.winner),
            'loser_username':  await self.get_profile_username(game.loser),
            'game_type': game.game_type,
            'tournament_id': str(game.tournament_id) if game.tournament_id else None
        }
        # print("-"*100, game_data, "-"*100, games, "-"*100, flush=True, sep="\n")

        if game.id in games:
            games.pop(game.id)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'game_over',
                'game_data': game_data,
            }
        )
    
    async def game_over(self, event):
        game_data = event['game_data']
        you_won = self.username == game_data['winner_username']
        game_type = game_data['game_type']
        
        if game_type == "Unranked":
            await self.send(json.dumps({
                'game_over': True,
                'type': 'game_over',
                'game_type': game_type,
                'you_won': you_won,
                'added_xp': 50 if you_won else 0
            }))
        elif game_type == "Ranked":
            await self.send(json.dumps({
                'game_over': True,
                'type': 'game_over',
                'game_type': game_type,
                'you_won': you_won,
                'added_xp': 50 if you_won else 0,
                'added_elo': 50 if you_won else 0
            }))
        elif game_type == "Tournament":
            # Notify tournament brackets change
            await game_finished(game_data['id'], game_data['tournament_id'])

            await self.send(json.dumps({
                'game_over': True,
                'type': 'game_over',
                'game_type': game_type,
                'tournament_url': f'/pimpon/game/tournament/{game_data["tournament_id"]}',
                'you_won': you_won,
            }))

        await self.close()
    
    async def send_scores(self):
        """Sends the current scores to the clients."""

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'score_update',
                'scores': self.game.scores,
                'player_names': {"player1": self.game.player1_name, "player2": self.game.player2_name}
            }
        )

    async def send_which_player(self):
        """Sends the player number to the clients."""
        player = self.game.username_to_player.get(self.username)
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
            'type': 'game_message',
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
            'scores': event['scores'],
            'player_names': event['player_names']
        }))
