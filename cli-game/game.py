import aiohttp
from blessed import Terminal
from urls import ws_url

term = Terminal()

table_3d_width = 1.36
table_3d_height = 0.77

table_2d_width = 42
table_2d_height = int((table_2d_width * (table_3d_height / table_3d_width)) // 2)
mult_3d_to_2d_x = table_2d_width / (2 * table_3d_width)
mult_3d_to_2d_z = table_2d_height / (2 * table_3d_height)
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

def draw_game(game_state):
    with term.hidden_cursor():
        # full_screen()
        print(term.clear)
        print(' +' + '-' * (table_2d_width - 2) + '+')
        for _ in range(table_2d_height - 1):
            print(term.center(''))
        print(' +' + '-' * (table_2d_width - 2) + '+')

        player1_pos = (table_3d_height + game_state['paddles']['player1']['z']) * mult_3d_to_2d_z
        player2_pos = (table_3d_height + game_state['paddles']['player2']['z']) * mult_3d_to_2d_z

        print(term.move_xy(0, 1 + int(player1_pos)) + term.bold('█'))
        print(term.move_xy(table_2d_width - 1, 1 + int(player2_pos)) + term.bold('█'))

        ball_x = (table_3d_width + game_state['ball_position']['x']) * mult_3d_to_2d_x
        ball_z = (table_3d_height + game_state['ball_position']['z']) * mult_3d_to_2d_z

        print(term.move_xy(int(ball_x), 1 + int(ball_z)) + term.bold('o'))
    pass

def draw_timer(timer):
    pass

def draw_game_over(data):
    pass

def handle_data(data):
    if 'type' not in data:
        return

    if (data['type'] == 'game_update'):
        draw_game(data['game_state'])
    elif (data['type'] == 'score_update'):
        print("Score update")
    elif (data['type'] == 'timer_update'):
        draw_timer(data['timer'])
    elif (data['type'] == 'game_over'):
        draw_game_over(data)

async def connect_to_game(game_url: str, session: aiohttp.ClientSession):
    game_url = '/ws' + game_url.replace("/remote", "")
    async with session.ws_connect(ws_url(game_url)) as ws:
        async for msg in ws:
            if msg.type == aiohttp.WSMsgType.TEXT:
                data = msg.json()
                handle_data(data)
            elif msg.type == aiohttp.WSMsgType.CLOSED:
                print("WebSocket closed")
                break
            elif msg.type == aiohttp.WSMsgType.ERROR:
                print("WebSocket error")
                break

async def game_screen(game_url: str, session: aiohttp.ClientSession):
    await connect_to_game(game_url, session)