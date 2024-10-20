from django.contrib.auth.models import User
from django.db.models import Q
from django.db.models.signals import post_save
from django.dispatch import receiver
from game.models import Game, GameStat
from ranking.models import Rank, push_to_arena_post

@receiver(post_save, sender=Game)
def create_stats(sender, instance, created, **kwargs):
    if created:
        GameStat.objects.create(player=instance.winner, game=instance, points_scored=11)
        GameStat.objects.create(player=instance.loser, game=instance, points_scored=5)
