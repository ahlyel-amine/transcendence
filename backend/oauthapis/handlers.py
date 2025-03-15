import os
from io import BytesIO
import requests
from random import choice, randint
from string import ascii_uppercase, digits
from PIL import Image
from django.core.exceptions import ObjectDoesNotExist
from django.core.files.base import ContentFile
from profiles.models import User

from .signals import oauth_token_obtained
from .views import OauthProviderCallbackView


def filter_user_info(user_info, info_map=None, email_suffix="Test"):
    """
    Filter user info from the response data then map it to the required fields
    """
    avatar_path = user_info
    for path in info_map.get("avatar"):
        avatar_path = avatar_path.get(path)
    username = user_info.get(info_map.get("username"))
    email = user_info.get(info_map.get("email"))
    avatar = avatar_path
    if not username:
        characters = ascii_uppercase + digits
        length = randint(16, 32)
        username = "".join(choice(characters) for _ in range(length))
    if not email:
        email = f"{username}@{email_suffix}.com"
    if not avatar:
        avatar = "/default.jpg"
    return {
        "username": username,
        "email": email,
        "avatar": avatar,
    }

def pixelate_image(image, pixel_size=10):

    img = Image.open(BytesIO(image))

    width, height = img.size
    img_small = img.resize(
        (width // pixel_size, height // pixel_size), 
        resample=Image.NEAREST
    )

    img_pixelated = img_small.resize((width, height), Image.NEAREST)
    output = BytesIO()
    img_pixelated.save(output, format='JPEG')
    pixelated_content = output.getvalue()
    return pixelated_content
    


def upload_avatar(image_url, username):
    """
    Upload user avatar to the server
    """
    response = requests.get(image_url)
    if response.status_code == 200:
        image_content = response.content
        extension = os.path.splitext(image_url)[1]
        if not extension:
            extension = ".jpg"

        if not os.path.exists("/media/avatars"):
            os.makedirs("/media/avatars")
        image_file_name = f"{username + extension}"
        image_path = f"/media/avatars/{image_file_name}"
        with open(image_path, "wb") as image:
            image.write(image_content)
        image_content = pixelate_image(image_content)
        
        return image_file_name, image_content
    return None


def fetch_user_info(sender, **kwargs):
    """
    Signal handler to fetch user info from the resource server then create a user model
    """

    access_token = kwargs.get("access_token")
    resource_url = kwargs.get("resource_url")
    if access_token and resource_url:
        headers = {"Authorization": f"Bearer {access_token}"}
        data = requests.get(resource_url, headers=headers).json()
        data = filter_user_info(data, kwargs.get("p_map"), kwargs.get("email_suffix"))
        results = kwargs.get("results")
        try:
            User.objects.get(username=data.get("username"))
        except ObjectDoesNotExist:
            user = User.objects.create_user(
                username=data.get("username"), email=data.get("email"), is_active=True
            )
            image_name, uploaded_avatar = upload_avatar(data.get("avatar"), data.get("username"))
            if image_name:
                user.profile.avatar.save(image_name, ContentFile(uploaded_avatar), save=True)
        results.append(data)


oauth_token_obtained.connect(fetch_user_info, sender=OauthProviderCallbackView)
