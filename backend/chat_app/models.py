from django.db import models

from profiles.models import Profile


class Message(models.Model):
    sender = models.ForeignKey(
        Profile, related_name="send_message", on_delete=models.CASCADE
    )
    reciever = models.ForeignKey(
        Profile, related_name="recieve_message", on_delete=models.CASCADE
    )
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    # class Meta:
    #     unique_together = ("content", "timestamp")

    def __str__(self):
        return (
            self.sender.user.first_name
            + "  ==>  "
            + self.reciever.user.first_name
            + ":   "
            + self.content
        )
