from datetime import datetime
from profiles.models import Profile, Stats
from random import uniform
import asyncio
from typing import TYPE_CHECKING
from .models import Game, GameStat
from channels.db import database_sync_to_async
if TYPE_CHECKING:
    from .GameConsumer import GameConsumer

config = {
    "paddleMaxOffset": 0.8,
    "paddleSpeed": 1.2,
    "speedMultiplier": 0.01,
    "ballInitialVelocity": 1.8,
    "paddleColliderWidth": 0.16,
    "timerBetweenRounds": 1,
    "winningCondition": 5
}

@database_sync_to_async
def announce_winner(memory_game, game_id):
    """Announces the winner of the game."""
    print("Announcing winner...")
    try:
        game = Game.objects.get(id=game_id)
    except Game.DoesNotExist:
        print("Game not found")
        return

    p1 = Profile.objects.get(user__username=memory_game.p1_username)
    p2 = Profile.objects.get(user__username=memory_game.p2_username)
    
    if memory_game.scores['player1'] > memory_game.scores['player2']:
        game.winner = p1
        game.loser = p2
    else:
        game.winner = p2
        game.loser = p1

    # Update the game in db
    game.is_finished = True
    game.end_time = datetime.now()

    # Set the Game stat
    GameStat.objects.create(game_id=game_id, player=p1, points_scored=memory_game.scores['player1'], role="Attacker")
    GameStat.objects.create(game_id=game_id, player=p2, points_scored=memory_game.scores['player2'], role="Defender")

    game.save()

    handle_game_result(game)

    return game

def handle_game_result(game: Game):
    print("handling result...")

    # game_result = f"{self.game.scores['player1']} : {self.game.scores['player2']}"
    # MatchHistory.objects.create(username=game.player_1_id, game=game, is_winner=(game.winner == game.player_1), result=game_result)
    # MatchHistory.objects.create(username=game.player_2_id, game=game, is_winner=(game.winner == game.player_2), result=game_result)

    player1_stats = Stats.objects.get(user__username=game.player_1.user.username)
    player1_stats.wins += 1 if game.winner == game.player_1 else 0
    player1_stats.losses += 1 if game.winner == game.player_2 else 0
    player1_stats.win_streak += 1 if game.winner == game.player_1 else 0
    player1_stats.save()

    player2_stats = Stats.objects.get(user__username=game.player_2.user.username)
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

async def set_timeout(delay, func, *args):
    await asyncio.sleep(delay)
    if args:
        await func(*args)
    else:
        await func()

class PingPongGame:
    def __init__(self, game: Game, game_consumer: 'GameConsumer'):
        self.game_consumer = game_consumer
        self.scores = {'player1': 0, 'player2': 0}
        self.game_state = 'waiting'  # waiting, playing, game_over
        self.game_id = game.id

        p1_username = game.player_1.user.username
        p2_username = game.player_2.user.username
        p1_display_name = game.player_1.display_name
        p2_display_name = game.player_2.display_name

        self.p1_username = p1_username
        self.p2_username = p2_username
        self.player1_name = p1_display_name
        self.player2_name = p2_display_name
        self.username_to_player = {p1_username: 'player1', p2_username: 'player2'}
        self.player_state = {'player1': False, 'player2': False}

        self.reset_round(1)

    def set_player_state(self, username, state):
        self.player_state[self.username_to_player[username]] = state

    def ball_movement(self, delta):
        self.ball_position['x'] += self.ball_velocity['x'] * delta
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

    def ball_collision(self, delta):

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

            self.ball_velocity['z'] = (rand_z / steps_count_x) * delta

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

    def move_paddles(self, delta):
        if self.paddles['player1']['axis'] != 0:
            self.paddles['player1']['z'] += self.paddles['player1']['axis'] * config['paddleSpeed'] * delta
            self.paddles['player1']['z'] = self.clamp(self.paddles['player1']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])

        if self.paddles['player2']['axis'] != 0:
            self.paddles['player2']['z'] += -self.paddles['player2']['axis'] * config['paddleSpeed'] * delta
            self.paddles['player2']['z'] = self.clamp(self.paddles['player2']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])


    def update(self, delta: float):

        self.move_paddles(delta)
        self.ball_movement(delta)
        self.ball_collision(delta)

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
            game = await announce_winner(self, self.game_id)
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

        if self.game_state == 'playing':
            asyncio.create_task(set_timeout(1, self.start_game_timer, sign))