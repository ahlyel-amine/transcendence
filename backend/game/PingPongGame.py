from random import uniform
import asyncio
from typing import TYPE_CHECKING
from .models import Game
if TYPE_CHECKING:
    from .GameConsumer import GameConsumer

config = {
    "paddleMaxOffset": 0.8,
    "paddleSpeed": 1.2,
    "speedMultiplier": 0.01,
    "ballInitialVelocity": 1.8,
    "paddleColliderWidth": 0.16,
    "timerBetweenRounds": 3,
    "winningCondition": 11
}

async def set_timeout(delay, func, *args):
    await asyncio.sleep(delay)
    if args:
        await func(*args)
    else:
        await func()

class PingPongGame:
    def __init__(self, player1_id, player2_id, player_names, game_consumer: 'GameConsumer'):
        self.game_consumer = game_consumer
        self.scores = {'player1': 0, 'player2': 0}
        self.game_state = 'waiting'  # waiting, playing, game_over
        self.player1_id = player1_id
        self.player2_id = player2_id
        self.player1_name = player_names[0]
        self.player2_name = player_names[1]
        self.id_to_player = {player1_id: 'player1', player2_id: 'player2'}
        self.player_state = {'player1': False, 'player2': False}

        self.reset_round(1)
    
    def set_player_state(self, player_id, state):
        self.player_state[self.id_to_player[player_id]] = state

    def ball_movement(self):
        self.ball_position['x'] += self.ball_velocity['x'] / 60
        self.ball_position['z'] += self.ball_velocity['z']

    async def player1_scored(self):
        self.scores['player1'] += 1
        await self.game_consumer.send_scores()
        if await self.check_winner():
            return
        self.reset_round(1)

    async def player2_scored(self):
        self.scores['player2'] += 1
        await self.game_consumer.send_scores()
        if await self.check_winner():
            return
        self.reset_round(-1)

    def ball_collision(self):

        # Check if ball reached the boundaries
        if abs(self.ball_position['x']) > 1.3 - 0.1:
            if self.ball_is_out:
                return

            # Check if it didn't hit the first paddle
            if self.ball_velocity['x'] < 0 and abs(self.ball_position['z'] - self.paddles['player1']['z']) > config["paddleColliderWidth"]:
                self.ball_is_out = True
                asyncio.create_task(set_timeout(2, self.player2_scored))
                return

            # Check if it didn't hit the second paddle
            if self.ball_velocity['x'] > 0 and abs(self.ball_position['z'] - self.paddles['player2']['z']) > config["paddleColliderWidth"]:
                self.ball_is_out = True
                asyncio.create_task(set_timeout(2, self.player1_scored))
                return

            self.ball_velocity['x'] = -self.ball_velocity['x']
            self.ball_position['x'] = self.clamp(self.ball_position['x'], -(1.3 - 0.1), (1.3 - 0.1))

            # Velocity increase overtime
            # sign = (1 if self.ball_velocity['x'] > 0 else -1)
            self.ball_velocity['x'] += self.ball_velocity['x'] * config['speedMultiplier']

            steps_count_x = 2 * 1.3 / abs(self.ball_velocity['x'])
            offset_to_right_corner = config['paddleMaxOffset'] - self.ball_position['z']
            offset_to_left_corner = -config['paddleMaxOffset'] - self.ball_position['z']

            min_offset = min(offset_to_right_corner, offset_to_left_corner)
            max_offset = max(offset_to_right_corner, offset_to_left_corner)

            rand_z = uniform(min_offset, max_offset)

            self.ball_velocity['z'] = rand_z / (60 * steps_count_x)
    
    def clamp(self, val, low, high):
        if val < low:
            return low
        if val > high:
            return high
        return val

    def move_paddle(self, player, axis, steps=False):
        if player not in ['player1', 'player2']:
            print('Invalid player')
            return

        if steps:
            self.paddles[player]['axis'] = 0
            self.paddles[player]['z'] += axis * config['paddleSpeed'] * 1/30
            self.paddles[player]['z'] = self.clamp(self.paddles[player]['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])
        else:
            self.paddles[player]['axis'] = axis

    def move_paddles(self):
        if self.paddles['player1']['axis'] != 0:
            self.paddles['player1']['z'] += self.paddles['player1']['axis'] * config['paddleSpeed'] * 1/60
            self.paddles['player1']['z'] = self.clamp(self.paddles['player1']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])

        if self.paddles['player2']['axis'] != 0:
            self.paddles['player2']['z'] += -self.paddles['player2']['axis'] * config['paddleSpeed'] * 1/60
            self.paddles['player2']['z'] = self.clamp(self.paddles['player2']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])


    def update(self):

        self.move_paddles()
        self.ball_movement()
        self.ball_collision()

    
    async def stop_timer(self):
        self.timer = -1
        await self.game_consumer.send_timer()

    async def start_game_timer(self, sign):
        await self.game_consumer.send_timer()

        if self.timer <= 0:
            self.ball_velocity = {'x': sign * config['ballInitialVelocity'], 'z': 0}
            asyncio.create_task(set_timeout(1, self.stop_timer))
            return

        self.timer -= 1
        asyncio.create_task(set_timeout(1, self.start_game_timer, sign))


    async def check_winner(self):
        """
        Checks if there is a winner
        @returns `True` if the game is over `False` otherwise
        """
        if self.scores['player1'] >= config['winningCondition'] or self.scores['player2'] >= config['winningCondition']:
            self.game_state = 'game_over'
            print("Game Over")
            game = await self.game_consumer.announce_winner()
            await self.game_consumer.send_game_over(game)
            return True
        return False

    def reset_round(self, sign):
        """Reset the ball to the center after a point is scored."""
        self.ball_position = {'x': 0, 'z': 0}
        self.ball_velocity = {'x': 0, 'z': 0}
        self.paddles = {'player1': {'z': 0, 'axis': 0}, 'player2': {'z': 0, 'axis': 0}}  # Y positions for paddles
        self.ball_is_out = False
        self.timer = config['timerBetweenRounds']

        asyncio.create_task(set_timeout(1, self.start_game_timer, sign))