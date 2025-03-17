from django.urls import path

from . import  views

urlpatterns = [
    path("notifications/", views.NotificationListView.as_view(), name="user_notifications"),
    path("notifications/read/", views.read_notifications, name="read_notifications"),
    path("notifications/read/<int:pk>/", views.read_single_notification, name="read_single_notification"),
]

