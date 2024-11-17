from django.apps import AppConfig


class ProfilesConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "profiles"

    def ready(self):
        from profiles.signals import activation_email_sent, send_activation_email  # noqa
        from profiles.views import EmailActivationView, RegisterView  # noqa

        activation_email_sent.connect(send_activation_email, sender=RegisterView)  # noqa
        activation_email_sent.connect(send_activation_email, sender=EmailActivationView)  # noqa
