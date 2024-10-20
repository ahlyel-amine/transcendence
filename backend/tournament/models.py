from django.db import models


class Tournament(models.Model):
    name = models.CharField(max_length=50)
    players = models.ManyToManyField("profiles.Profile", related_name="tournament_players")
    is_finished = models.BooleanField(default=False)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
