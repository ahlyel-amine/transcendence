from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models.signals import post_save, post_delete
from django.utils.translation import gettext_lazy as _
import game
import ranking

class CustomUserManager(BaseUserManager):
    """
    Custom user model manager where email is the unique identifiers
    for authentication instead of usernames.
    """

    def create_user(self, email, password=None, **extra_fields):
        """
        Create and save a user with the given email and password.
        """
        if not email:
            raise ValueError(_("The Email must be set"))
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, password, **extra_fields):
        """
        Create and save a SuperUser with the given email and password.
        """
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError(_("Superuser must have is_staff=True."))
        if extra_fields.get("is_superuser") is not True:
            raise ValueError(_("Superuser must have is_superuser=True."))
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]
    is_active = models.BooleanField(default=False)

    objects = CustomUserManager()

    def profile(self):
        profile = Profile.objects.get(user=self)
        return profile


class Profile(models.Model):
    RANK_CHOICES = [
        ("Unranked", "Unranked"),
        ("Bronze", "Bronze"),
        ("Silver", "Silver"),
        ("Gold", "Gold"),
        ("Platinum", "Platinum"),
        ("Diamond", "Diamond"),
        ("Transcendence", "Transcendence"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    avatar = models.ImageField(default="avatars/default.jpg", upload_to="avatars/")
    display_name = models.CharField(max_length=50, unique=True)
    xp = models.IntegerField(default=0)
    level = models.IntegerField(default=1)
    # rank = models.CharField(max_length=50, default="Unranked", choices=RANK_CHOICES)

    def __str__(self) -> str:
        return self.display_name

    def clean(self):
        if not self.display_name.strip():
            raise ValidationError("Display name cannot be empty")

    def save(self, *args, **kwargs):
        self.clean()
        # Level up if xp is greater than or equal to xp_to_next_level
        if self.xp >= self.xp_to_next_level():
            self.xp -= self.xp_to_next_level()
            self.level += 1
        super(Profile, self).save(*args, **kwargs)

    def xp_to_next_level(self):
        return 100 + (self.level - 1) * 50

    def xp_progress(self):
        return "{:.2f}".format((self.xp / self.xp_to_next_level()) * 100)

class Friendship(models.Model):

    STATUS = [
        ("PENDING", "PENDING"),
        ("ACCEPTED", "ACCEPTED"),
    ]
    created = models.DateTimeField(auto_now_add=True, editable=False)
    creator = models.ForeignKey(
        User, related_name="friendship_creator_set", on_delete=models.CASCADE
    )
    friend = models.ForeignKey(User, related_name="friend_set", on_delete=models.CASCADE)
    status = models.CharField(default="PENDING", max_length=10, choices=STATUS)
    blocked_by_creator = models.BooleanField(default=False)
    blocked_by_friend = models.BooleanField(default=False)

    unique_together = ("creator", "friend")


class Stats(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    wins = models.IntegerField(default=0)
    losses = models.IntegerField(default=0)
    win_streak = models.IntegerField(default=0)

def create_user_profile(sender, instance, created, **kwargs):
    if created:
        profile = Profile.objects.create(user=instance, display_name=instance.username)
        Stats.objects.create(user=instance)
        game.models.GameSettings.objects.create(player=profile)
        ranking.models.Rank.objects.create(profile=profile)

def save_user_profile(sender, instance, **kwargs):
    if hasattr(instance, 'profile'):
        instance.profile.save()
    else:
        Profile.objects.create(user=instance, display_name=instance.username)

def delete_user_profile(sender, instance, **kwargs):
    if instance.user:
        instance.user.delete()

post_save.connect(create_user_profile, sender=User)
post_delete.connect(delete_user_profile, sender=Profile)