from chatAPIs.views import MessagesView, UsersView
from django.urls import path
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema

urlpatterns = [
    path(
        "api/messages/",
        swagger_auto_schema(
            method="get",
            manual_parameters=[
                openapi.Parameter(
                    "user_id",
                    openapi.IN_QUERY,
                    description="User id with whom current user has discution",
                    type=openapi.TYPE_INTEGER,
                ),
            ],
        )(MessagesView.as_view()),
        name="messages",
    ),
    path("api/chat_users/", UsersView.as_view(), name="chat_users"),
]
