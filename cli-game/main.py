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
    """Ignore CTRL+C (SIGINT)"""
    pass
    # print(term.clear + term.move_y(term.height // 2) + term.center("👋 Exiting..."))
    # loop = asyncio.get_event_loop()
    # loop.close()
    # sys.exit(0)

# Register the signal handler
signal.signal(signal.SIGINT, signal_handler)

async def main():
    async with aiohttp.ClientSession() as session:
        await login_screen(session)
        play_again = True
        while play_again:
            game_url = await lobby_screen(session)
            if game_url is None:
                break
            play_again = await game_screen(game_url, session)

if __name__ == "__main__":
    print("--- NEW LOG ---", file=open('log.txt', 'a'))
    try:
        asyncio.run(main())
    except:
        pass
        #signal_handler(signal.SIGINT, None)
