from django.db.models.signals import post_save
from django.dispatch import receiver
from game.models import Game, GameStat
from ranking.models import push_to_arena_post  # noqa


# @receiver(post_save, sender=Game)
# def create_stats(sender, instance, created, **kwargs):
#     if created:
#         GameStat.objects.create(player=instance.winner, game=instance, points_scored=11)
#         GameStat.objects.create(player=instance.loser, game=instance, points_scored=5)
