from rest_framework import serializers


class signinSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    class Meta:
        fields = ["email", "password"]


class signoutSerializer(serializers.Serializer):
    class Meta:
        fields = []
