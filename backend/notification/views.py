from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Notification
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

class MarkAsReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, notification_id):
        try:
            notification = Notification.objects.get(id=notification_id, user=request.user)
            notification.is_read = True
            notification.save()

            channel_layer = get_channel_layer()
            unread_count = Notification.objects.filter(user=request.user, is_read=False).count()

            async_to_sync(channel_layer.group_send)(
                f"user_{request.user.id}",
                {
                    "type": "badge_update",
                    "data": {"unread_count": unread_count},
                },
            )

            return Response({"message": "Notification marked as read."})
        except Notification.DoesNotExist:
            return Response({"error": "Notification not found."}, status=404)

def create_notification(user, title, message):
    notification = Notification.objects.create(
        user=user,
        title=title,
        message=message,
    )

    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"user_{user.id}",
        {
            "type": "send_notification",
            "data": {
                "id": notification.id,
                "title": title,
                "message": message,
                "is_read": notification.is_read,
                "created_at": str(notification.created_at),
            },
        },
    )
