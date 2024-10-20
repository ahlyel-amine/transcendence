from django.contrib.auth.models import User
from django.db import models


class TwoFaBase(models.Model):
    user = models.ForeignKey(User, related_name="auth_user", on_delete=models.CASCADE)
    key = models.CharField(max_length=64, unique=True)

    backup_tokens = models.JSONField(default=dict, blank=True)
