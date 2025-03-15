from django.db import models
from django.dispatch import Signal

push_to_arena_post = Signal()


class Rank(models.Model):
    RANK_CHOICES = [
        ("Unranked", "Unranked"),
        ("Iron", "Iron"),
        ("Bronze", "Bronze"),
        ("Silver", "Silver"),
        ("Gold", "Gold"),
        ("Platinum", "Platinum"),
        ("Diamond", "Diamond"),
        ("Transcendence", "Transcendence"),
    ]
    profile = models.OneToOneField("profiles.Profile", on_delete=models.CASCADE)
    rank = models.DecimalField(decimal_places=2, max_digits=6, default=100)
    rank_name = models.CharField(choices=RANK_CHOICES, max_length=15, default="Unranked")
    is_eligible = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        """
        Overriding the save method to calculate the rank_name based on the rank
        """
        rank_names = [
            (100, "Iron"),
            (200, "Bronze"),
            (300, "Silver"),
            (400, "Gold"),
            (500, "Platinum"),
            (600, "Diamond"),
            (float("inf"), "Transcendence"),
        ]
        if self.is_eligible:
            for rank, name in rank_names:
                if self.rank < rank:
                    self.rank_name = name
                    break
            super(Rank, self).save(*args, **kwargs)
        else:
            super(Rank, self).save(*args, **kwargs)
            push_to_arena_post.send(sender=self.__class__, instance=self, created=False)

    def __str__(self) -> str:
        return self.rank_name
