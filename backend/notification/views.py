from .models import Notification
from rest_framework.generics import ListAPIView
from .serializer import NotificationSerializer
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

class NotificationListView(ListAPIView):

    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

@api_view(['POST'])
def read_notifications(request):
    notifications = Notification.objects.filter(user=request.user)
    for notification in notifications:
        notification.is_read = True
        notification.save()
    return Response({'message': 'All notifications marked as read'}, status=status.HTTP_200_OK)

@api_view(['PATCH'])
def read_single_notification(request, pk):
    try:
        notification = Notification.objects.get(id=pk)
    except Notification.DoesNotExist:
        return Response({'message': 'Notification not found'}, status=status.HTTP_404_NOT_FOUND)
    if request.user != notification.user:
        return Response({'message': 'You are not allowed to mark this notification as read'}, status=status.HTTP_403_FORBIDDEN)
    notification.is_read = True
    notification.save()
    return Response({'message': 'Notification marked as read'}, status=status.HTTP_200_OK)
