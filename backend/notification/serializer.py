from django.contrib.auth.password_validation import validate_password
from .models import Notification
from rest_framework import serializers

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["title", "message", "created_at"]
