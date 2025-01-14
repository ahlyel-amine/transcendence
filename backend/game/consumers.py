import json
import asyncio
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .PingPongGame import PingPongGame
from datetime import datetime

class GameConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        self.room_name = "game"
        self.room_group_name = f"game_{self.room_name}"
        print("Connected to game")
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        # players.append(self)
        # print("Players: ", len(players))

        # if len(players) != 2:
        #     self.game_message({"message": "Waiting for another player"})
        #     return

        self.game = PingPongGame()
        await self.accept()

        self.running = True

        asyncio.create_task(self.game_loop())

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

        if action == 'move_paddle':
            # TODO: get user_id from self and figure out which player is moving the paddle
            player = 'player1'
            axis = data.get('axis')

            if player and axis in [-1, 0, 1]:
                self.game.move_paddle(player, axis)

    async def game_loop(self):
        print("Game loop started")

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
            'scores': self.game.scores,
        }

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'game_update',
                'game_state': game_state,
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