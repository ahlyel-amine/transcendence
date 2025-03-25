from django.db import models
from django.utils import timezone


class Tournament(models.Model):
    name = models.CharField(max_length=50)
    players = models.ManyToManyField("profiles.Profile", related_name="tournament_players")
    is_finished = models.BooleanField(default=False)
    winner = models.ForeignKey("profiles.Profile", on_delete=models.CASCADE, null=True, blank=True)
    start_time = models.DateTimeField(default=timezone.now)
    end_time = models.DateTimeField(null=True, blank=True)


class Bracket(models.Model):
    """
    A Bracket should have:
    state:
    Waiting: Waiting for child brackets to finish
    Ready: Players should join (Here is when the timeout timer starts)
    Playing: Players already joined and the game is playing (this happens when both players are ready)
    Finished: the game finished
    depth_level: which is 2 for quarterfinals / 1 for semi finals / 0 for finals
    winner
    player_1 (can be null if still waiting for child bracket)
    player_2 (same for this)
    game: (null until state becomes ready)
    tournament: the tournament this bracket is part of
    parent_bracket: this is basically for the the tree structure
    """
    WAITING = "Waiting"
    READY = "Ready"
    PLAYING = "Playing"
    FINISHED = "Finished"

    STATE_CHOICES = [
        (WAITING, "Waiting"),
        (READY, "Ready"),
        (PLAYING, "Playing"),
        (FINISHED, "Finished"),
    ]

    state = models.CharField(max_length=50, choices=STATE_CHOICES, default=WAITING)
    depth_level = models.IntegerField()
    winner = models.ForeignKey("profiles.Profile", on_delete=models.CASCADE, null=True, blank=True)
    player_1 = models.ForeignKey("profiles.Profile", on_delete=models.CASCADE, null=True, blank=True, related_name="player_1")
    player_2 = models.ForeignKey("profiles.Profile", on_delete=models.CASCADE, null=True, blank=True, related_name="player_2")
    player_1_ready = models.BooleanField(default=False)
    player_2_ready = models.BooleanField(default=False)
    timeout_time = models.DateTimeField(null=True, blank=True)
    game = models.ForeignKey("game.Game", on_delete=models.CASCADE, null=True, blank=True)
    tournament = models.ForeignKey("Tournament", on_delete=models.CASCADE)
    parent_bracket = models.ForeignKey("self", on_delete=models.CASCADE, null=True, blank=True)

    def get_view(self):
        return {
            "id": self.id,
            "state": self.state,
            "depth_level": self.depth_level,
            "winner": self.winner.display_name if self.winner else None,
            "player_1": self.player_1.display_name if self.player_1 else None,
            "player_2": self.player_2.display_name if self.player_2 else None,
            "player_1_username": self.player_1.user.username if self.player_1 else None,
            "player_2_username": self.player_2.user.username if self.player_2 else None,
            "player_1_ready": self.player_1_ready,
            "player_2_ready": self.player_2_ready,
            "timeout_time": self.timeout_time.isoformat() if self.timeout_time else None,
            "game": self.game.id if self.game else None,
            "parent_bracket": self.parent_bracket.id if self.parent_bracket else -1,
        }

    def __str__(self):
        return f"Bracket {self.id} - {self.state} - {self.tournament.name}"


