import json
import asyncio
from profiles.models import Stats
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .PingPongGame import PingPongGame
from datetime import datetime
from .models import Game, GameStat
from asgiref.sync import sync_to_async
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from tournament.consumers import game_finished
from django.contrib.auth.models import AnonymousUser
from notification.consumers import set_user_state

games = {}

class GameConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):

        user_from = self.scope["user"]

        if isinstance(user_from, AnonymousUser):
            await self.close(4001)
            return
        if not user_from.is_authenticated:
            await self.close()
        self.user_id = user_from.id
        
        self.game_id = self.scope["url_route"]["kwargs"]["game_id"]
        if not self.user_id or not self.game_id:
            print("[CLOSING] User_id and game_id are required")
            await self.accept_error_and_close("User_id and game_id are required")
            return

        print("User with id = ", self.user_id, " trying to connect to game with id = ", self.game_id)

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
        if game.player_1_id != self.user_id and game.player_2_id != self.user_id:
            print("[CLOSING] User is not part of the game")
            await self.accept_error_and_close("You are not part of the game")
            return

        self.room_name = "game_" + self.game_id
        self.room_group_name = f"game_{self.room_name}"

        await self.accept()
        await set_user_state(self.user_id, "playing")

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        print(f"User {self.user_id} connected to game")

        # Check if in memory game doesn't exist
        if not games.get(self.game_id):# and game.player_1_id == self.user_id:
            player_1_name, player_2_name = await self.get_players_display_names(game)
            self.game = PingPongGame(game.player_1_id, game.player_2_id, (player_1_name, player_2_name), self)
            self.game.set_player_state(self.user_id, True)
            games[self.game_id] = self.game
            print(f"On user {self.user_id} creating game {self.game_id}")
            await self.game_message({"message": "Waiting for the player"})
            await self.send_which_player()
            await self.send_scores()
            return

        self.game = games[self.game_id]
        self.game.set_player_state(self.user_id, True)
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
        
    async def accept_error_and_close(self, message):
        await self.accept()
        await self.send(json.dumps({"status": "error", "message": message}))
        await self.close()

    async def disconnect(self, close_code):

        if hasattr(self, "user_id"):
            print("User", self.user_id, "disconnected from game")

            await set_user_state(self.user_id, "offline")

            if hasattr(self, "game_id"):
                if self.game_id in games:
                    games[self.game_id].set_player_state(self.user_id, False)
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

    async def receive(self, text_data):
        """Handles incoming data from the client."""
        data = json.loads(text_data)
        action = data.get('action')

        if action == 'move_paddle' and hasattr(self, "game"):
            player = self.game.id_to_player.get(self.user_id)
            axis = data.get('axis')
            steps = data.get('steps')

            if player and axis in [-1, 0, 1]:
                self.game.move_paddle(player, axis, True if steps else False)

    async def game_loop(self):
        print(f"Game loop started id = {self.game_id} / user_id = {self.user_id}")

        try:
            while self.game.game_state == 'playing':
                self.game.update()
                await self.send_game_state()
                await asyncio.sleep(1 / 60)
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
    def announce_winner(self):
        """Announces the winner of the game."""
        print("Announcing winner...")
        try:
            game = Game.objects.get(id=self.game_id)
        except Game.DoesNotExist:
            print("Game not found")
            return
        if self.game.scores['player1'] > self.game.scores['player2']:
            game.winner_id = self.game.player1_id
            game.loser_id = self.game.player2_id
        else:
            game.winner_id = self.game.player2_id
            game.loser_id = self.game.player1_id

        # Update the game in db
        game.is_finished = True
        game.end_time = datetime.now()

        # Set the Game stat
        GameStat.objects.create(game_id=self.game_id, player_id=self.game.player1_id, points_scored=self.game.scores['player1'], role="Attacker")
        GameStat.objects.create(game_id=self.game_id, player_id=self.game.player2_id, points_scored=self.game.scores['player2'], role="Defender")

        game.save()

        self.handle_game_result(game)

        return game


    def handle_game_result(self, game: Game):
        print("handling result...")

        game_result = f"{self.game.scores['player1']} : {self.game.scores['player2']}"

        # MatchHistory.objects.create(user_id=game.player_1_id, game=game, is_winner=(game.winner == game.player_1), result=game_result)
        # MatchHistory.objects.create(user_id=game.player_2_id, game=game, is_winner=(game.winner == game.player_2), result=game_result)

        player1_stats = Stats.objects.get(user_id=game.player_1_id)
        player1_stats.wins += 1 if game.winner == game.player_1 else 0
        player1_stats.losses += 1 if game.winner == game.player_2 else 0
        player1_stats.win_streak += 1 if game.winner == game.player_1 else 0
        player1_stats.save()

        player2_stats = Stats.objects.get(user_id=game.player_2_id)
        player2_stats.wins += 1 if game.winner == game.player_2 else 0
        player2_stats.losses += 1 if game.winner == game.player_1 else 0
        player2_stats.win_streak += 1 if game.winner == game.player_2 else 0
        player2_stats.save()
        
        if game.game_type == "Unranked":
            winner = game.winner
            # +50 xp
            winner.xp += 50
            winner.save()
            pass
        elif game.game_type == "Ranked":
            winner = game.winner
            # +50 xp
            winner.xp += 50
            # winner.rank
            winner.save()
            # TODO: add elo up
            # winner.elo += 50
            pass
        elif game.game_type == "Tournament":
            pass

    async def send_game_over(self, game: Game):
        """Sends the game over data to the clients."""
        # Extract only the serializable data from the game object
        game_data = {
            'id': str(game.id),
            'winner_id': game.winner_id,
            'loser_id': game.loser_id,
            'game_type': game.game_type,
            'tournament_id': str(game.tournament_id) if game.tournament_id else None
        }
        print("-"*100, game_data, "-"*100, games, "-"*100, flush=True, sep="\n")
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'game_over',
                'game_data': game_data,
            }
        )
    
    async def game_over(self, event):
        game_data = event['game_data']
        you_won = self.user_id == game_data['winner_id']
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
                'tournament_url': f'/game/tournament/{game_data["tournament_id"]}',
                'you_won': you_won,
            }))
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
                'player_names': {"player1": self.game.player1_name, "player2": self.game.player2_name}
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
            'scores': event['scores'],
            'player_names': event['player_names']
        }))
