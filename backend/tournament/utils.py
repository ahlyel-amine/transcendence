from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from notification.models import  Notification

def notif_user_bracket(user):
    Notification.objects.create(
        user=user,
        title="Your bracket is ready",
        message="Your bracket is ready to play",
    )

    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"user_{user.id}",
        {
            "type": "send_notification",
            "data": {
                "title": "Bracket Ready",
                "message": "Your bracket is ready to play",
            },
        },
    )
