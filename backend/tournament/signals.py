from django.db.models.signals import post_save
from django.dispatch import receiver
from tournament.models import Bracket
import asyncio
from .consumers import start_timeout
import threading


@receiver(post_save, sender=Bracket)
def start_ready_timeout(sender, instance: Bracket, created, **kwargs):
  if created:
    print("Bracket created with state", instance.state)

  if instance.state == "Ready":
    start_timeout(instance.id)