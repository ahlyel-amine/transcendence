import math
import aiohttp
from blessed import Terminal
from urls import ws_url
from threading import Thread, Lock
import asyncio

term = Terminal()

running_lock = Lock()
is_running = False

table_3d_width = 1.36
table_3d_height = 0.77

table_2d_width = 42
table_2d_height = int((table_2d_width * (table_3d_height / table_3d_width)) // 2)
mult_3d_to_2d_x = table_2d_width / (2 * table_3d_width)
mult_3d_to_2d_z = table_2d_height / (2 * table_3d_height)

game_over_data = None
current_score = {
    'scores': {
        'player1': 0,
        'player2': 0
    },
    'player_names': {
        'player1': 'Player 1',
        'player2': 'Player 2',
    }
}
timer = -1
youare = None

# score = []

    #   const response = JSON.parse(msg.data);

    #   switch (response.type) {
    #     case 'game_update':
    #       onGameUpdate(response.game_state, game_data);
    #       break;
    #     case 'score_update':
    #       onScoreUpdate(response.scores);
    #       break;
    #     case 'whoami':
    #       onWhoami(response.youare, game_data);
    #       break;
    #     case 'timer_update':
    #       onTimerUpdate(response.timer);
    #       break;
    #     case 'game_over':
    #       onGameOver(response);
    #       break;
    #   }


# type GameStateData = {
#   paddles: {
#     player1: {z: number},
#     player2: {z: number}
#   },
#   ball_velocity: {x: number, z: number},
#   ball_position: {x: number, z: number}
# }

# def full_screen():
#     global table_2d_width, table_2d_height, mult_3d_to_2d_x, mult_3d_to_2d_z

#     table_2d_width = term.width - 2
#     table_2d_height = int((table_2d_width * (table_3d_height / table_3d_width)) // 2)
#     mult_3d_to_2d_x = table_2d_width / (2 * table_3d_width)
#     mult_3d_to_2d_z = table_2d_height / (2 * table_3d_height)
#     pass


def print_timer():
    s = ""
    if timer == 0:
        s = "Go!"
    else:
        s = str(timer)
    print(term.move_xy(0, 2 + table_2d_height // 3) + term.center(s, table_2d_width + 1))

# type ScoreUpdateData = {
#   scores: {
#     player1: number,
#     player2: number
#   },
#   player_names: {
#     player1: string,
#     player2: string
#   }
# }

def draw_score():
    global current_score
    if current_score is None:
        print()
        return
    s = f"{current_score["player_names"]["player1"]} | {current_score["scores"]["player1"]} | {current_score["scores"]["player2"]} | {current_score["player_names"]["player2"]}"
    print(term.center(s, table_2d_width + 1))

def on_draw_game(game_state):
    with term.hidden_cursor():
        print(term.clear)
        draw_score()
        print(' +' + '-' * (table_2d_width - 2) + '+')
        offset_y = 2
        offset_x = 1
        for _ in range(table_2d_height - 1):
            print(term.center(''))
        print(' +' + '-' * (table_2d_width - 2) + '+')

        player1_pos = (table_3d_height + game_state['paddles']['player1']['z']) * mult_3d_to_2d_z
        player2_pos = (table_3d_height + game_state['paddles']['player2']['z']) * mult_3d_to_2d_z

        if youare == 'player1':
            print(term.move_xy(offset_x, offset_y + int(player1_pos)) + term.orange(term.bold('█')))
        else:
            print(term.move_xy(offset_x, offset_y + int(player1_pos)) + term.bold('█'))

        if youare == 'player2':
            print(term.move_xy(offset_x + table_2d_width - 1, offset_y + int(player2_pos)) + term.orange(term.bold('█')))
        else:
            print(term.move_xy(offset_x + table_2d_width - 1, offset_y + int(player2_pos)) + term.bold('█'))

        if timer >= 0:
            print_timer()

        ball_x = (table_3d_width + game_state['ball_position']['x']) * mult_3d_to_2d_x
        ball_z = (table_3d_height + game_state['ball_position']['z']) * mult_3d_to_2d_z

        if (ball_x >= 0 and ball_x < table_2d_width - 1):
            print(term.move_xy(offset_x + int(ball_x), offset_y + int(ball_z)) + term.bold('o' if (ball_z - math.floor(ball_z)) > 0.5 else 'O'))
        print(term.move_xy(term.width - 1, term.height - 1))

def on_update_timer(_timer):
    global timer
    timer = _timer

def on_game_over(_game_over_data):
    set_running(False)
    global game_over_data
    game_over_data = _game_over_data

def on_update_score(score_data):
    global current_score
    current_score = score_data

def on_whoami(data):
    global youare
    youare = data['youare']

def handle_data(data):
    if 'type' not in data:
        return

    if (data['type'] == 'game_update'):
        on_draw_game(data['game_state'])
    elif (data['type'] == 'score_update'):
        on_update_score(data)
    elif (data['type'] == 'timer_update'):
        on_update_timer(data['timer'])
    elif (data['type'] == 'game_over'):
        on_game_over(data)
    elif (data['type'] == 'whoami'):
        on_whoami(data)
    

async def handle_input(ws: aiohttp.ClientWebSocketResponse):
    with term.cbreak():
        while get_is_running():
            key = term.inkey()
            try:
                if key.name == "KEY_UP":
                    await ws.send_json({'action': 'move_paddle', 'axis': -1, 'steps': True})
                elif key.name == "KEY_DOWN":
                    await ws.send_json({'action': 'move_paddle', 'axis': 1, 'steps': True})
            except:
                break

def set_running(value):
    running_lock.acquire()
    global is_running
    is_running = value
    running_lock.release()

def get_is_running():
    running_lock.acquire()
    value = is_running
    running_lock.release()
    return value

async def callback(args):
    await handle_input(args)

def between_callback(args):
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    loop.run_until_complete(callback(args))
    loop.close()

async def connect_to_game(game_url: str, session: aiohttp.ClientSession):
    game_url = '/ws' + game_url.replace("/remote", "").replace("/pimpon", "")
    async with session.ws_connect(ws_url(game_url)) as ws:
        print("Connected ?", file=open('log.txt', 'a'));
        set_running(True)
        Thread(target=between_callback, args=(ws,)).start()
        async for msg in ws:
            if msg.type == aiohttp.WSMsgType.TEXT:
                data = msg.json()
                handle_data(data)
            elif msg.type == aiohttp.WSMsgType.CLOSED:
                print("WebSocket closed")
                set_running(False)
                break
            elif msg.type == aiohttp.WSMsgType.ERROR:
                print("WebSocket error")
                set_running(False)
                break

def reset_data():
    global game_over_data, current_score, timer, youare
    game_over_data = None
    current_score = {
        'scores': {
            'player1': 0,
            'player2': 0
        },
        'player_names': {
            'player1': 'Player 1',
            'player2': 'Player 2'
        }
    }
    timer = -1
    youare = None

def draw_play_again():
    buttons = ["Play Again", "Exit"]
    reset_data()

    """Draws the play again screen."""
    while True:
        with term.fullscreen(), term.cbreak(), term.hidden_cursor():
            if game_over_data is not None:
                you_won = game_over_data['you_won']
                print(term.clear)
                print(term.move_y(term.height // 4) + term.center("👾 Game over"))
                print(term.move_y(term.height // 4 + 2) + term.center(f"You {'won' if you_won else 'lost'}!"))
                if you_won:
                    print(term.move_y(term.height // 4 + 3) + term.center(f"{'+' if you_won else '-'}{game_over_data['added_xp']} XP"))

            for i, button in enumerate(buttons):
                button_text = f"[ {button} ]"
                if i == selected_index:
                    button_text = term.reverse(button_text)  # Highlight selected
                print(term.move_y(term.height // 2 + i * 2) + term.center(button_text))

            key = term.inkey()
            print("Key pressed", key.name, file=open('log.txt', 'a'))

            if key.name == "KEY_UP":
                selected_index = (selected_index - 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_DOWN":
                selected_index = (selected_index + 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_ENTER":
                if selected_index == 0:
                    return True
                else:
                    return False

async def game_screen(game_url: str, session: aiohttp.ClientSession):
    global game_over_data
    game_over_data = None
    print(term.clear)
    await connect_to_game(game_url, session)
    return draw_play_again()