from django.db.models.signals import post_save
from django.dispatch import receiver
from tournament.models import Bracket
from .consumers import start_timeout
from .utils import notif_user_bracket

@receiver(post_save, sender=Bracket)
def start_ready_timeout(sender, instance: Bracket, created, **kwargs):
  if created:
    print("Bracket created with state", instance.state)

  if instance.state == "Ready":
    notif_user_bracket(instance.player_1.user)
    notif_user_bracket(instance.player_2.user)
    start_timeout(instance.id)