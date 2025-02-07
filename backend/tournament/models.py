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
    WAITING = "waiting"
    READY = "ready"
    PLAYING = "playing"
    FINISHED = "finished"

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
    game = models.ForeignKey("game.Game", on_delete=models.CASCADE, null=True, blank=True)
    tournament = models.ForeignKey("Tournament", on_delete=models.CASCADE)
    parent_bracket = models.ForeignKey("self", on_delete=models.CASCADE, null=True, blank=True)


