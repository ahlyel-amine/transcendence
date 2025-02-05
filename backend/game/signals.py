from django.db.models.signals import post_save
from django.dispatch import receiver
from profiles.models import MatchHistory
from game.models import Game, GameStat
from ranking.models import push_to_arena_post  # noqa


# @receiver(post_save, sender=GameStat)
# def update_profile_data(sender, instance: GameStat, created, **kwargs):
#   if created:
    # game = instance.game
    # result_str = f"{instance.points_scored} : {}"

    # MatchHistory.objects.create(user_id=instance.player_id, game=instance.game, is_winner=(instance.game.winner == instance.player), result="")
    # Stats Table in profile ?

# @receiver(post_save, sender=Game)
# def create_stats(sender, instance, created, **kwargs):
#     if created:
#         GameStat.objects.create(player=instance.winner, game=instance, points_scored=11)
#         GameStat.objects.create(player=instance.loser, game=instance, points_scored=5)
