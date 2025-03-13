from django.db import models
from django.db.models.signals import Signal
from django.utils import timezone
from profiles.models import Profile
from tournament.models import Tournament
from django.core.validators import MinValueValidator, MaxValueValidator

rank_update = Signal()


class Game(models.Model):

    GAME_TYPES = (
        ("Ranked", "Ranked"),
        ("Unranked", "Unranked"),
        ("Tournament", "Tournament"),
    )

    TOURNEY_STATUS = (
        ("Brackets", "Brackets"),
        ("Semi-final", "Semi-final"),
        ("Final", "Final"),
    )
    player_1 = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="game_player_1_set",
        default=None,
    )
    player_2 = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="game_player_2_set",
        default=None,
    )
    winner = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="game_winner_set",
        default=None,
        null=True,
        blank=True,
    )
    loser = models.ForeignKey(
        Profile,
        on_delete=models.CASCADE,
        related_name="game_loser_set",
        default=None,
        null=True,
        blank=True,
    )

    start_time = models.DateTimeField(default=timezone.now)
    end_time = models.DateTimeField(null=True, blank=True)

    is_started = models.BooleanField(default=False)
    is_finished = models.BooleanField(default=False)

    game_type = models.CharField(max_length=10, default="Unranked", choices=GAME_TYPES)
    tournament = models.ForeignKey(Tournament, on_delete=models.PROTECT, null=True, blank=True)
    status = models.CharField(max_length=10, choices=TOURNEY_STATUS, null=True, blank=True)

    def __str__(self):
        return f"{self.id}"


class GameStat(models.Model):
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name="game_stats")
    player = models.ForeignKey(Profile, on_delete=models.CASCADE)
    points_scored = models.IntegerField(default=0)
    points_streak = models.IntegerField(default=0)
    role = models.CharField(
        max_length=10,
        default="Attacker",
        choices=(("Attacker", "Attacker"), ("Defender", "Defender")),
    )

    def __str__(self):
        return f"{self.player.display_name} {"won" if self.game.winner == self.player else "lost"} with {self.points_scored} goals"

class GameSettings(models.Model):
    player = models.OneToOneField(Profile, on_delete=models.CASCADE)
    player1_color = models.CharField(max_length=7, default="#50ff80")
    player2_color = models.CharField(max_length=7, default="#8050ff")
    light_x = models.DecimalField(
        default=1.0,
        validators=[
            MinValueValidator(-2.0),
            MaxValueValidator(2.0)
        ],
        max_digits=3,
        decimal_places=1
    )
    light_y = models.DecimalField(
        default=2.0,
        validators=[
            MinValueValidator(1.0),
            MaxValueValidator(2.0)
        ],
        max_digits=3,
        decimal_places=1
    )
    light_z = models.DecimalField(
        default=0.0,
        validators=[
            MinValueValidator(-1.0),
            MaxValueValidator(1.0)
        ],
        max_digits=3,
        decimal_places=1
    )
    pixel_size = models.IntegerField(default=1)
