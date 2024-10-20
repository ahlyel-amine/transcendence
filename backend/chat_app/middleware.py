from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser

from profiles.models import Profile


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
            return Profile.objects.first()  # Get the first user in the database
        except Profile.DoesNotExist:
            return AnonymousUser()
