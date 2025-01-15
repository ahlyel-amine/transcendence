import json
import asyncio
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .PingPongGame import PingPongGame
from datetime import datetime

# games = []
players = []

class GameConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user_id = self.scope["query_string"].decode("utf-8").split("=")[1]
        print(self.user_id)
        if not self.user_id:
            await self.close()
            return

        self.room_name = "game"
        self.room_group_name = f"game_{self.room_name}"
        print("Connected to game")
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        # just tests
        players.append(self)
        print("Players: ", len(players))

        if len(players) != 2:
            self.game_message({"message": "Waiting for another player"})
            return await self.accept()

        if len(players) >= 2:
            player1 = players.pop()
            player2 = players.pop()
            self.game = PingPongGame(player1.user_id, player2.user_id)
            player2.game = self.game
            self.running = True
            await self.accept()
            asyncio.create_task(self.game_loop())

        # self.game = PingPongGame()
        # games.append(self.game)
        # await self.accept()

        # self.running = True


    async def disconnect(self, close_code):
        print("Disconnected from game")
        self.running = False
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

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
        print("Game loop started")

        self.old_scores = self.game.scores.copy()

        while self.running:
            # message = "Game loop message"

            self.game.update()

            await self.send_game_state()

            await asyncio.sleep(1/60)

    async def send_game_state(self):
        """Sends the current game state to the clients."""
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


        if self.old_scores != self.game.scores:
            await self.send_scores()
            self.old_scores = self.game.scores.copy()
    
    async def send_scores(self):
        """Sends the current scores to the clients."""

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'score_update',
                'scores': self.game.scores,
            }
        )

    async def game_message(self, event):
        message = event['message']
        await self.send(text_data=json.dumps({
            'message': message,
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }))

    async def game_update(self, event):
        """Receives the game state from the server and sends it to the client."""
        await self.send(text_data=json.dumps({
            'game_state': event['game_state']
        }))
    
    async def score_update(self, event):
        """Receives the score update from the server and sends it to the client."""
        await self.send(text_data=json.dumps({
            'scores': event['scores']
        }))

