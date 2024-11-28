from django.contrib.auth.backends import ModelBackend
from profiles.models import User


class EmailOrUsernameModelBackend(ModelBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        if username is None or password is None:
            return None
        try:
            if "@" in username:
                user = User._default_manager.get_by_natural_key(username)
            else:
                user = User.objects.get(username=username)
        except User.DoesNotExist:
            User().set_password(password)
        else:
            if user.check_password(password):
                return user
        return None


class OauthBackend(ModelBackend):
    def authenticate(self, request, email=None, **kwargs):
        login_type = kwargs.get("l_type", None)
        if email is None:
            email = kwargs.get(User.USERNAME_FIELD)
        if email is None or login_type is None:
            return None
        try:
            user = User.objects.get(email=email)
            return user
        except User.DoesNotExist:
            return None
