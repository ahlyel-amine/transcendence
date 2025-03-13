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
    """Handle CTRL+C (SIGINT) gracefully."""
    print(term.clear + term.move_y(term.height // 2) + term.center("👋 Exiting..."))
    sys.exit(0)

# Register the signal handler
signal.signal(signal.SIGINT, signal_handler)

async def main():
    async with aiohttp.ClientSession() as session:
        await login_screen(session)
        game_url = await lobby_screen(session)
        await game_screen(game_url, session)

if __name__ == "__main__":
    print("--- NEW LOG ---", file=open('log.txt', 'a'))
    asyncio.run(main())
