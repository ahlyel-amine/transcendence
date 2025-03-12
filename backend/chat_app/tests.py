import asyncio

from asgiref.sync import sync_to_async
from channels.auth import AuthMiddlewareStack
from channels.routing import URLRouter
from channels.testing import ChannelsLiveServerTestCase, WebsocketCommunicator

from profiles.models import Profile, User

from .routing import websocket_urlpatterns


from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser



class AlwaysAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        # Always authenticate as the first user in the database
        scope["user"] = await self.get_user()
        return await self.app(scope, receive, send)

    @database_sync_to_async
    def get_user(self):
        try:
            return User.objects.first()
        except User.DoesNotExist:
            return AnonymousUser()


def create_user(user_name: str, mail: str):
    user = User.objects.create_user(
        username=user_name, email=mail, password="password", is_active=True
    )
    return user


class ChatTest(ChannelsLiveServerTestCase):

    async def testUnauthConnection(self):
        application = AuthMiddlewareStack(URLRouter(websocket_urlpatterns))
        communicator = WebsocketCommunicator(
            application, self.live_server_url + "/ws/chat/2/"
        )

        try:
            connected = await asyncio.wait_for(communicator.connect(), timeout=5.0)
            self.assertTrue(connected)
            print("WebSocket connection established")
        except asyncio.TimeoutError:
            self.fail("WebSocket connection timed out")
        finally:
            await communicator.disconnect()

    async def testSendReceiveMsg(self):
        self.user = await sync_to_async(create_user)("Mor01", "mor01@test.me")
        self.user2 = await sync_to_async(create_user)("Mor02", "mor02@test.me")

        user2_id = self.user2.id
        application = AlwaysAuthMiddleware(URLRouter(websocket_urlpatterns))
        scope = {"user": self.user}
        communicator = WebsocketCommunicator(
            application, self.live_server_url + f"/ws/chat/{user2_id}/", scope
        )
        try:
            connected = await asyncio.wait_for(communicator.connect(), timeout=5.0)
            self.assertTrue(connected)
            await communicator.send_json_to(
                {"type": "chat_message", "message": "From test"}
            )
            response = await communicator.receive_json_from()
            assert response == {"type": "chat_message", "message": "From test"}
        except asyncio.TimeoutError:
            self.fail("WebSocket connection timed out")
        except Exception as e:
            self.fail(f"An error occurred: {e}")
        except Profile.DoesNotExist:
            self.fail("An error occurred: Profile DoesNotExist")
        finally:
            await communicator.disconnect()
