from django.urls import path
from . import views

urlpatterns = [
    path(
        "macth_history/",
        views.MatchHistoryViewSet.as_view(
            {"get": "history"}
        ),
        name="match_history"
    ),
]
