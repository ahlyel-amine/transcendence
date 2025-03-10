import aiohttp
from blessed import Terminal

term = Terminal()

buttons = ["Play Normal", "Play Ranked"]
selected_index = 0
status = "None"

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

def handle_selection(session: aiohttp.ClientSession):
    if selected_index == 0:
        play_normal()
    elif selected_index == 1:
        play_ranked()

def play_normal(session: aiohttp.ClientSession):
    # session.ws_connect()
    pass

def play_ranked(session: aiohttp.ClientSession):
    pass

def lobby_screen(session: aiohttp.ClientSession):
    """Handles user input and navigation in the lobby."""
    global selected_index, status
    with term.fullscreen(), term.cbreak(), term.hidden_cursor():
        while True:
            draw_lobby()
            key = term.inkey()

            if key.name == "KEY_UP":
                selected_index = (selected_index - 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_DOWN":
                selected_index = (selected_index + 1) % len(buttons)  # Wrap around
            elif key.name == "KEY_ENTER":
                status = f"✅ Selected: {buttons[selected_index]}"
                draw_lobby()
                term.inkey()  # Wait for key press to continue
                status = "None"  # Reset status
