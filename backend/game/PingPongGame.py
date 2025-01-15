from random import uniform

config = {
    "paddleMaxOffset": 0.8,
    "paddleSpeed": 1.2,
    "ballInitialVelocity": 1.8,
    "paddleColliderWidth": 0.16,
    "timerBetweenRounds": 3
}

class PingPongGame:
    def __init__(self, player1_id, player2_id):
        self.ball_position = {'x': 0, 'z': 0}
        self.ball_velocity = {'x': config['ballInitialVelocity'], 'z': 0}  # Ball speed
        self.paddles = {'player1': {'z': 0, 'axis': 0}, 'player2': {'z': 0, 'axis': 0}}  # Y positions for paddles
        self.scores = {'player1': 0, 'player2': 0}
        self.game_state = 'waiting'  # waiting, playing, game_over
        self.ball_is_out = False
        self.player1_id = player1_id
        self.player2_id = player2_id
        self.id_to_player = {player1_id: 'player1', player2_id: 'player2'}

    def ball_movement(self):
        self.ball_position['x'] += self.ball_velocity['x'] / 60
        self.ball_position['z'] += self.ball_velocity['z']

    def ball_collision(self):

        # Check if ball reached the boundaries
        if abs(self.ball_position['x']) > 1.3 - 0.1:
            if self.ball_is_out:
                return

            # Check if it didn't hit the first paddle
            if self.ball_velocity['x'] < 0 and abs(self.ball_position['z'] - self.paddles['player1']['z']) > config["paddleColliderWidth"]:
                self.ball_is_out = True
                self.scores['player2'] += 1
                self.reset_round(1)
                self.ball_is_out = False
                # TODO: game over
                return

            # Check if it didn't hit the second paddle
            if self.ball_velocity['x'] > 0 and abs(self.ball_position['z'] - self.paddles['player2']['z']) > config["paddleColliderWidth"]:
                self.ball_is_out = True
                self.scores['player1'] += 1
                self.reset_round(-1)
                self.ball_is_out = False
                # TODO: game over
                return

            self.ball_velocity['x'] = -self.ball_velocity['x']
            self.ball_position['x'] = self.clamp(self.ball_position['x'], -(1.3 - 0.1), (1.3 - 0.1))

            # Velocity increase overtime
            self.ball_velocity['x'] += (1 if self.ball_velocity['x'] > 0 else -1) * 0.01

            # steps_count_x = 2 * 1.3 / abs(self.ball_velocity['x'])
            # offset_to_right_corner = config['paddleMaxOffset'] - self.ball_position['z']
            # offset_to_left_corner = -config['paddleMaxOffset'] - self.ball_position['z']

            # min_offset = min(offset_to_right_corner, offset_to_left_corner)
            # max_offset = max(offset_to_right_corner, offset_to_left_corner)

            # rand_z = uniform(min_offset, max_offset)

            # self.ball_velocity['z'] = rand_z / steps_count_x
    
    def clamp(self, val, low, high):
        if val < low:
            return low
        if val > high:
            return high
        return val

    def move_paddle(self, player, axis):
        if player not in ['player1', 'player2']:
            print('Invalid player')
            return

        # if self.paddles[player]['axis']
        self.paddles[player]['axis'] = axis

    def move_paddles(self):
        if self.paddles['player1']['axis'] != 0:
            self.paddles['player1']['z'] += self.paddles['player1']['axis'] * config['paddleSpeed'] * 1/60
            self.paddles['player1']['z'] = self.clamp(self.paddles['player1']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])

        if self.paddles['player2']['axis'] != 0:
            self.paddles['player2']['z'] += self.paddles['player2']['axis'] * config['paddleSpeed'] * 1/60
            self.paddles['player2']['z'] = self.clamp(self.paddles['player2']['z'], -config['paddleMaxOffset'], config['paddleMaxOffset'])


    def update(self):

        self.move_paddles()
        self.ball_movement()
        self.ball_collision()

    def reset_round(self, sign):
        """Reset the ball to the center after a point is scored."""
        self.ball_position = {'x': 0, 'z': 0}
        self.ball_velocity = {'x': sign * config['ballInitialVelocity'], 'z': 0}
        self.paddles['player1']['z'] = 0
        self.paddles['player2']['z'] = 0