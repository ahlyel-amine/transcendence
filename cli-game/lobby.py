import aiohttp
from blessed import Terminal

from urls import matchmaking_normal_url, matchmaking_ranked_url

term = Terminal()

buttons = ["Play Normal", "Play Ranked", "Exit"]
selected_index = 0
status = "None"
game_url = None

def draw_lobby():
    """Draws the lobby screen with buttons and status."""
    print(term.clear)
    print(term.move_y(term.height // 4) + term.center(term.bold("🎮 Game Lobby")))
    print(term.move_y(term.height // 4 + 2) + term.center(f"Status: {status}"))

    # Render buttons
    for i, button in enumerate(buttons):
        button_text = f"[ {button} ]"
        if i == selected_index:
            button_text = term.reverse(button_text)  # Highlight selected
        print(term.move_y(term.height // 2 + i * 2) + term.center(button_text))

async def handle_selection(session: aiohttp.ClientSession):
    if selected_index == 0:
        return await play("normal", session)
    elif selected_index == 1:
        return await play("ranked", session)

async def play(what: str, session: aiohttp.ClientSession):
    global status, game_url
    if what == "normal":
        url = matchmaking_normal_url()
    else:
        url = matchmaking_ranked_url()
    async with session.ws_connect(url) as ws:
        async for msg in ws:
            if msg.type == aiohttp.WSMsgType.TEXT:
                data = msg.json()
                if 'status' in data:
                    if data["status"] == "matched":
                        game_url = data["url"]
                        status = "Matched! Game starting..."
                        # print("matched", game_url)
                        draw_lobby()
                        return game_url
                    elif data["status"] == "error":
                        print(term.center(term.red(data["message"])))
                    elif data["status"] == "waiting":
                        status = "In Queue..."
                        draw_lobby()
            elif msg.type == aiohttp.WSMsgType.CLOSED:
                print("WebSocket closed", file=open('log.txt', 'a'))
                break
            elif msg.type == aiohttp.WSMsgType.ERROR:
                print("WebSocket error", file=open('log.txt', 'a'))
                break
        return None

async def lobby_screen(session: aiohttp.ClientSession):
    """Handles user input and navigation in the lobby."""
    global selected_index, status, game_url
    status = "None"
    selected_index = 0
    game_url = None
    with term.fullscreen(), term.cbreak(), term.hidden_cursor():
        while True:
            draw_lobby()
            key = term.inkey()

            if key.name == "KEY_UP":
                selected_index = (selected_index - 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_DOWN":
                selected_index = (selected_index + 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_ENTER":
                # Handling exit
                if selected_index == 2:
                    return None

                draw_lobby()
                if status == "None":
                    print("hh", file=open('log.txt', 'a'))

                    try:
                        ret = await handle_selection(session)
                    except:
                        status = "Connection Error"
                        ret = None

                    if ret != None:
                        return ret
                term.inkey()  # Wait for key press to continue
                # status = "None"  # Reset status
