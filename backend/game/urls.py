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
    path(
        "match_history/<str:username>/",
        views.MatchHistoryViewSet.as_view(
            {"get": "user_match_history"}
        ),
        name="user_match_history"
    ),
    path(
        "game_settings/",
        views.GameSettingsView.as_view(),
        name="game_settings"
    ),
]
