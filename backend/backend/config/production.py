import os

from .base import *  # noqa: F401, F403

# Database
# https://docs.djangoproject.com/en/4.2/ref/settings/#databases

SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT=True
DEBUG = False

SECURE_HSTS_SECONDS= 1209600 # 2 weeks 
SECURE_HSTS_PRELOAD =True 
SECURE_HSTS_INCLUDE_SUBDOMAINS=True 


DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ["POSTGRES_DB"],
        "USER": os.environ["POSTGRES_USER"],
        "PASSWORD": os.environ["POSTGRES_PASSWORD"],
        "HOST": os.environ["POSTGRES_HOST"],
        "PORT": os.environ["POSTGRES_PORT"],
    }
}
