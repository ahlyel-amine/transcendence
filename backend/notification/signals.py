from django.db.models.signals import post_save, pre_delete
from django.dispatch import receiver
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import  Notification
from profiles.models import Friendship

@receiver(post_save, sender=Friendship)
def notify_friendship_status(sender, instance, created, **kwargs):

    if not instance.blocked_by_creator and not instance.blocked_by_friend:
        notification_message = (
            f"You have a new friend request from {instance.creator.username}"
            if created
            else f"{instance.friend.username} accepted your friend request."
        )

        notification = Notification.objects.create(
            user=instance.friend if created else instance.creator,
            title="new friend request" if created else "friend request accepted",
            message=notification_message,
            friend=instance.creator.username if created else instance.friend.username,
            type="friendship",
        )
        notification.save()

        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            f"user_{instance.friend.id}" if created else f"user_{instance.creator.id}",
            {
                "type": "send_notification",
                "data": {
                    "id": notification.id,
                    "title": "Friendship Update",
                    "message": notification_message,
                    "friend": instance.creator.username if created else instance.friend.username,
                    "is_read": False,
                    "type": "friendship",
                },
            },
        )
