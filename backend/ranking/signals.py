from decimal import Decimal

from django.contrib.auth.models import User
from django.db.models import Q
from django.db.models.signals import post_save
from django.dispatch import receiver
from game.models import Game, GameStat
from ranking.models import Rank, push_to_arena_post


@receiver(post_save, sender=Game)
def update_ranking(sender, instance, created, **kwargs):
    if not created and instance.game_type == "Ranked" and instance.is_finished:
        print(
            '_'* 50,
            '\n',
            'Game:', instance,
            'is_finished:' , instance.is_finished,
            '\n',
            'created:', created,
            '\n',
            'game_type:', instance.game_type,
            '\n',
            '_'* 50,
        )
        ranking_system(instance)
        # pass

@receiver(push_to_arena_post)
def push_to_arena(sender, instance, created, **kwargs):
    if created:
        print("am receiving the signal")
        if check_eligibility(instance):
            instance.is_eligible = True
            instance.save()


def check_eligibility(rank: Rank) -> bool:
    player = rank.profile
    games = Game.objects.filter((Q(player_1=player) | Q(player_2=player)) & Q(game_type="Ranked"))
    if games.count() >= 3:
        return True
    return False


def ranking_system(game: Game):
    print("Ranking system started ... ")
    winner = game.winner
    loser = game.loser

    stats_winner = GameStat.objects.get(player=winner, game=game)
    stats_loser =  GameStat.objects.get(player=loser, game=game)

    winner_rank = winner.rank.rank
    loser_rank = loser.rank.rank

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
    # Rmax = Decimal(600)
    # P1 = (1.0 / (1.0 + pow(10, ((rating1 – rating2) / 400)))); 
# 
    # # Experience factor
    # Experience_winner_dynamic_factor = experience_factor(winner)
    # Experience_loser_dynamic_factor = experience_factor(loser)
    # print("Experience factor")
    # print(
    #     "Experience winner_dynamic_factor:",
    #     Experience_winner_dynamic_factor,
    #     "Experience loser_dynamic_factor:",
    #     Experience_loser_dynamic_factor,
    # )

    # Rating range factor

    # Rating_winner_dynamic_factor = (Rmax - winner_rank) / Rmax
    # Rating_loser_dynamic_factor = (Rmax - loser_rank) / Rmax
    # print("Rating range factor")
    # print(
    #     "Rating_winner_dynamic_factor:",
    #     Rating_winner_dynamic_factor,
    #     "Rating_loser_dynamic_factor:",
    #     Rating_loser_dynamic_factor,
    # )
    # Performance consistency factor

    # Opponent rating difference factor

    # Opponent_winner_dynamic_factor = abs(loser_rank - winner_rank) / Rmax
    # Opponent_loser_dynamic_factor = abs(winner_rank - loser_rank) / Rmax

    # print("Opponent rating difference factor")
    # print(
    #     "Opponent_winner_dynamic_factor:",
    #     Opponent_winner_dynamic_factor,
    #     "Opponent_loser_dynamic_factor:",
    #     Opponent_loser_dynamic_factor,
    # )

    delta_winner = Decimal(32) * winner_dynamic_factor * (actual_winner - expected_winner)
    delta_loser = Decimal(32) * winner_dynamic_factor * (actual_loser - expected_loser)
    # print("delta_winner:", delta_winner, "delta_loser:", delta_loser)
    # Activity factor
    # delta_winner *= activity_factor(winner)
    # delta_loser *= activity_factor(loser)

    # Ineligibility factor
    # if not winner.rank.is_eligible:
    #     delta_winner *= Decimal(2)
    # if not loser.rank.is_eligible:
    #     delta_loser *= Decimal(2)

    winner.rank.rank = winner_rank + delta_winner
    loser.rank.rank = (loser_rank + delta_loser) if (loser_rank > delta_loser) >= 0 else 0
    print("loser_rank:", loser_rank, "delta_loser:", delta_loser)
    print("loser rank:", loser.rank.rank)
    loser.rank.save()
    winner.rank.save()


def experience_factor(player: User) -> Decimal:
    games = Game.objects.filter((Q(player_1=player) | Q(player_2=player)) & Q(game_type="Ranked"))
    played_games = games.count()
    return Decimal(1) / (Decimal(1) + Decimal(played_games))


# def activity_factor(player: User) -> Decimal:
#     last_game = Game.objects.filter((Q(player_1=player) | Q(player_2=player)) & Q(game_type="Ranked")).order_by("-date").first() # noqa
#     if last_game:
#         return Decimal((last_game.date - datetime.now()).days) / 30
#     return Decimal(1)
