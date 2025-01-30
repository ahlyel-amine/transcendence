from .base import *  # noqa: F401, F403

# Database
# https://docs.djangoproject.com/en/4.2/ref/settings/#databases
CSRF_COOKIE_SECURE = False
DEBUG = True

INSTALLED_APPS += [  # noqa: F405
    "debug_toolbar",
]

MIDDLEWARE += [  # noqa: F405
    "debug_toolbar.middleware.DebugToolbarMiddleware",
]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
    }
}

INTERNAL_IPS = [
    "127.0.0.1:8000",
]
