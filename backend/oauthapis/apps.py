from django.apps import AppConfig


class OauthapisConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "oauthapis"

    def ready(self):
        import oauthapis.handlers  # noqa
