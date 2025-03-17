from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.dispatch import Signal
from django.http import JsonResponse
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from profiles.models import User
from threading import Thread
from logging import getLogger
from backend.config.apps.auth import BACKEND_URL, EMAIL_HOST_USER

logger = getLogger(__name__)

activation_email_sent = Signal()


def send_activation_email(sender, **kwargs):
    """
    Generate token and send activation email
    """
    def send_email_task():
        try:
            user = kwargs.get("user")
            uid = urlsafe_base64_encode(force_bytes(user.id))
            token = default_token_generator.make_token(user)
            activation_link = f"{BACKEND_URL}/api/activate/{uid}/{token}/"
            subject = "Activate Your account"
            message = (
                f"Hi {user.username},\n\nClick the link below to activate your account:\n{activation_link}"
            )
            send_mail(subject, message, EMAIL_HOST_USER, [user.email], fail_silently=True)     
        except Exception as e:
            logger.error(f"Failed to send activation email to {user.email}: {str(e)}")

    email_thread = Thread(target=send_email_task)
    email_thread.daemon = True
    email_thread.start()


def activate_account(request, uidb64, token):
    """
    Check the activation link
    """
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(id=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        user = None
    if user and default_token_generator.check_token(user, token):
        user.is_active = True
        user.save()
        return JsonResponse({"message": "Your account has been activated."}, status=200)
    if user:
        user.delete()
    return JsonResponse({"message": "The activation link is invalid or expired."}, status=400)
