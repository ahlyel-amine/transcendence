from blessed import Terminal
import sys
import signal

def signal_handler(sig, frame):
    """Handle CTRL+C (SIGINT) gracefully."""
    print(term.clear + term.move_y(term.height // 2) + term.center("👋 Exiting..."))
    sys.exit(0)

# Register the signal handler
signal.signal(signal.SIGINT, signal_handler)

term = Terminal()

# Dummy credentials
USERNAME = "admin"
PASSWORD = "secret"

def get_input(prompt, hide=False):
    """ Get user input, optionally hiding the input for passwords. """
    with term.cbreak():  # Read keys one at a time
        print(term.move_y(term.height // 2) + term.center(prompt), end="", flush=True)
        print(term.move_down(1) + term.move_x(len(term.center(prompt).rstrip()) - len(prompt)), end="", flush=True)
        user_input = ""
        while True:
            key = term.inkey()
            if key.name == "KEY_ENTER":
                print(term.move_x(0) + term.clear_eol)
                break
            elif key.name == "KEY_BACKSPACE":
                if len(user_input) == 0:
                    continue
                user_input = user_input[:-1]
                print("\b \b", end="", flush=True)  # Erase last character
            elif key.isprintable:
                user_input += key
                print("*" if hide else key, end="", flush=True)
                #print(term.center(user_input), end="", flush=True)
    print()  # Move to the next line
    return user_input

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

def lobby_screen():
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

def login_screen():
    """ Simple terminal-based login screen. """
    with term.fullscreen(), term.hidden_cursor(), term.cbreak():
        logged_in = False
        while not logged_in:
            print(term.clear + term.move_y(term.height // 4) +  term.center(term.bold("Login Portal\n")))

            username = get_input("Username: ")
            password = get_input("Password: ", hide=True)

            if username == USERNAME and password == PASSWORD:
                print(term.center(term.green("Login Successful!")))
                logged_in = True
            else:
                print(term.center(term.red("Invalid credentials. Try again.")))

            term.inkey()  # Wait for a key press before exiting

if __name__ == "__main__":
    login_screen()
    lobby_screen()

