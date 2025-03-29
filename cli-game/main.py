import signal
import sys
import aiohttp
from blessed import Terminal
from game import game_screen
from login import login_screen
from lobby import lobby_screen
import asyncio

term = Terminal()

def signal_handler(sig, frame):
    """CTRL+C (SIGINT)"""
    try:
        print(term.clear + term.move_y(term.height // 2) + term.center("👋 Exiting..."))
        print(term.move_y(term.height // 2 + 1) + term.center("Please click [ESC] to exit."))
        for task in asyncio.all_tasks():
            task.cancel()
        asyncio.get_running_loop().stop()
        sys.exit(0)
    except:
        pass

# Register the signal handler
signal.signal(signal.SIGINT, signal_handler)

async def main():
    async with aiohttp.ClientSession() as session:
        didLog = await login_screen(session)
        if not didLog:
            return
        play_again = True
        while play_again:
            game_url = await lobby_screen(session)
            if game_url is None:
                break
            play_again = await game_screen(game_url, session)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except:
        pass
        #signal_handler(signal.SIGINT, None)
