from decimal import Decimal
from django.db.models.signals import post_save
from django.dispatch import receiver
from game.models import Game, GameStat
from ranking.models import Rank

@receiver(post_save, sender=Game)
def update_ranking(sender, instance, created, **kwargs):
    if not created and instance.game_type == "Ranked" and instance.is_finished:
        ranking_system(instance)

def ranking_system(game: Game):
    print("Ranking system started ... ")
    winner = game.winner
    loser = game.loser

    stats_winner = GameStat.objects.get(player=winner, game=game)
    stats_loser =  GameStat.objects.get(player=loser, game=game)

    winner_rank = winner.rank.rank + 1
    loser_rank = loser.rank.rank + 1

    # excepted result
    expected_winner = Decimal(1) / (
        Decimal(1) + Decimal(10) ** ((loser_rank - winner_rank) / Decimal(400))
    )
    expected_loser = Decimal(1) - expected_winner

    # actual result
    actual_winner = Decimal(stats_winner.points_scored) / Decimal(
        stats_winner.points_scored + stats_loser.points_scored
    )
    actual_loser = Decimal(1) - actual_winner

    # dynamic factor
    winner_dynamic_factor = Decimal(1)
    loser_dynamic_factor = Decimal(1)

    ranks_sum = winner_rank + loser_rank
    if winner_rank > loser_rank:
        winner_dynamic_factor = ranks_sum / loser_rank
        loser_dynamic_factor = winner_dynamic_factor
    else:
        winner_dynamic_factor = ranks_sum / winner_rank
        loser_dynamic_factor = winner_dynamic_factor

    print("dynnamic factor")
    print(
        "winner_dynamic_factor:",
        winner_dynamic_factor,
        "loser_dynamic_factor:",
        loser_dynamic_factor,
    )

    delta_winner = Decimal(32) * winner_dynamic_factor * (actual_winner - expected_winner)
    delta_loser = Decimal(32) * winner_dynamic_factor * (actual_loser - expected_loser)

    winner.rank.rank = winner_rank + delta_winner
    loser.rank.rank = (loser_rank + delta_loser) if (loser_rank + delta_loser) >= 0 else 0
    loser.rank.save()
    winner.rank.save()
