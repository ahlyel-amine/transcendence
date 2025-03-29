import aiohttp
from blessed import Terminal
from urls import login_url

term = Terminal()

async def send_login_request(username, password, session: aiohttp.ClientSession):
    """Sends a login request to the backend."""
    try:
        async with session.post(login_url(), json={"username": username, "password": password}) as response:
            return await response.json(), response.status
    except:
        return {"message": "Connection Error"}, 400


async def login_screen(session: aiohttp.ClientSession):
    """ Simple terminal-based login screen with backend authentication. """
    with term.fullscreen(), term.hidden_cursor(), term.cbreak():
        logged_in = False
        while not logged_in:
            print(term.clear + term.move_y(term.height // 4) + term.center(term.bold("Login Portal\n")))

            username = get_input("Username: ")
            if username is None:
                return False
            password = get_input("Password: ", hide=True)
            if password is None:
                return False

            response_data, status_code = await send_login_request(username, password, session)

            if status_code == 200:
                print(term.center(term.green("Login Successful!")))
                logged_in = True
            else:
                error_message = response_data.get("message", "Invalid credentials. Try again.")
                print(term.center(term.red(error_message)))

            key = term.inkey()  # Wait for a key press before retrying
            if key.name == "KEY_ESCAPE":
                return None
        return True

def get_input(prompt, hide=False):
    """ Get user input, optionally hiding the input for passwords. """
    with term.cbreak():  # Read keys one at a time
        print(term.move_y(term.height // 2) + term.center(prompt), end="", flush=True)
        print(term.move_down(1) + term.move_x(len(term.center(prompt).rstrip()) - len(prompt)), end="", flush=True)
        user_input = ""
        while True:
            key = term.inkey()
            if key.name == "KEY_ESCAPE":
                print(term.move_x(0) + term.clear_eol)
                return None
            if key.name == "KEY_ENTER":
                print(term.move_x(0) + term.clear_eol)
                break
            elif key.name == "KEY_BACKSPACE":
                if len(user_input) == 0:
                    continue
                user_input = user_input[:-1]
                print(term.move_y(term.height // 2) + term.move_down(1))
                print(term.center("*" * len(user_input)) if hide else term.center(user_input), end="", flush=True)
            elif key.isprintable:
                if len(user_input) >= term.width - 2:
                    continue
                user_input += key
                print(term.move_y(term.height // 2) + term.move_down(1))
                print(term.center("*" * len(user_input)) if hide else term.center(user_input), end="", flush=True)
    print()  # Move to the next line
    return user_input
