import requests
from django.contrib.auth.models import User
from django.core.exceptions import ObjectDoesNotExist

from .signals import oauth_token_obtained
from .views import OauthProviderCallbackView


def filter_user_info(user_info, info_map=None):
    """
    Filter user info from the response data then map it to the required fields
    """
    avatar_path = user_info
    for path in info_map.get("avatar"):
        avatar_path = avatar_path.get(path)

    return {
        "username": user_info.get(info_map.get("username")),
        "email": user_info.get(info_map.get("email")),
        "avatar": avatar_path,
    }


def fetch_user_info(sender, **kwargs):
    """
    Signal handler to fetch user info from the resource server then create a user model
    """
    access_token = kwargs.get("access_token")
    resource_url = kwargs.get("resource_url")
    if access_token and resource_url:
        headers = {"Authorization": f"Bearer {access_token}"}
        data = requests.get(resource_url, headers=headers).json()
        data = filter_user_info(data, kwargs.get("p_map"))
        results = kwargs.get("results")
        try:
            User.objects.get(username=data.get("username"))
        except ObjectDoesNotExist:
            User.objects.create_user(username=data.get("username"), email=data.get("email"))
        results.append(data)


oauth_token_obtained.connect(fetch_user_info, sender=OauthProviderCallbackView)
