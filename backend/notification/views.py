from .models import Notification
from rest_framework.generics import ListAPIView
from .serializer import NotificationSerializer

class NotificationListView(ListAPIView):

    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
