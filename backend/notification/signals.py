from django.db.models.signals import post_save
from django.dispatch import receiver
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import  Notification
from profiles.models import Friendship

@receiver(post_save, sender=Friendship)
def notify_friendship_status(sender, instance, created, **kwargs):

    print('hello everyone')
    if instance.status in ["PENDING", "ACCEPTED"] and not instance.blocked_by_creator and not instance.blocked_by_friend:
        notification_message = (
            f"You have a new friend request from {instance.creator.username}"
            if instance.status == "PENDING"
            else f"{instance.creator.username} accepted your friend request."
        )
        Notification.objects.create(
            user=instance.friend,
            title="Friendship Request",
            message=notification_message,
        )
        
        channel_layer = get_channel_layer()
        print(f"user_{instance.friend.id}")
        async_to_sync(channel_layer.group_send)(
            f"user_{instance.friend.id}",
            {
                "type": "send_notification",
                "data": {
                    "title": "Friendship Update",
                    "message": notification_message,
                },
            },
        )
