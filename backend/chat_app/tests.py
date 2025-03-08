import asyncio

from asgiref.sync import sync_to_async
from channels.auth import AuthMiddlewareStack
from channels.routing import URLRouter
from channels.testing import ChannelsLiveServerTestCase, WebsocketCommunicator

from profiles.models import Profile, User

from .middleware import AlwaysAuthMiddleware
from .routing import websocket_urlpatterns


def create_user(user_name: str, mail: str):
    user = User.objects.create_user(
        username=user_name, email=mail, password="password", is_active=True
    )
    profile = Profile.objects.get(user=user)
    return profile


class ChatTest(ChannelsLiveServerTestCase):

    async def testUnauthConnection(self):
        application = AuthMiddlewareStack(URLRouter(websocket_urlpatterns))
        communicator = WebsocketCommunicator(
            application, self.live_server_url + "/ws/chat/2/"
        )

        try:
            connected = await asyncio.wait_for(communicator.connect(), timeout=5.0)
            self.assertTrue(connected)
        except asyncio.TimeoutError:
            self.fail("WebSocket connection timed out")
        finally:
            await communicator.disconnect()

    async def testSendReceiveMsg(self):
        self.user = await sync_to_async(create_user)("Mor01", "mor01@test.me")
        self.user2 = await sync_to_async(create_user)("Mor02", "mor02@test.me")
        get_user_id = lambda profile: profile.user.id  # noqa

        user2_id = await sync_to_async(get_user_id)(self.user2)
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
            # response = await communicator.receive_json_from()
            # assert response == {"type": "chat_message", "message": "From test"}
        except asyncio.TimeoutError:
            self.fail("WebSocket connection timed out")
        except Exception as e:
            self.fail(f"An error occurred: {e}")
        except Profile.DoesNotExist:
            self.fail("An error occurred: Profile DoesNotExist")
        finally:
            await communicator.disconnect()
