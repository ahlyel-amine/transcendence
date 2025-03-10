import jwt
from profiles.models import User
from django.conf import settings
from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth.models import AnonymousUser
from channels.db import database_sync_to_async

@database_sync_to_async
def get_user_from_jwt(token):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        user = User.objects.get(id=payload['user_id'])
        return user
    except jwt.ExpiredSignatureError:
        raise AuthenticationFailed('Token is expired')
    except jwt.DecodeError:
        raise AuthenticationFailed('Error decoding token')

class SocketAuthMiddleware:
    def __init__(self, inner):
        self.inner = inner
    async def __call__(self, scope, receive, send):
        token = scope['cookies'].get('access_token')

        if token:
            try:
                scope['user'] = await get_user_from_jwt(token)
            except:
                scope['user'] = AnonymousUser()
        return await self.inner(scope, receive, send)
