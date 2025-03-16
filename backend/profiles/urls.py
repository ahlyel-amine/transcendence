from django.urls import path

from . import friendshipViews, views
from .signals import activate_account

urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="user_register"),
    path("activate/", views.EmailActivationView.as_view(), name="email_activation"),
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("profiles/<str:username>/", views.SingleProfileView.as_view(), name="profile"),
    path("profiles/", views.ProfilesListView.as_view(), name="profiles"),
    path("leaderboard/", views.LeaderboardView.as_view(), name="leaderboard"),
    path("activate/<uidb64>/<token>/", activate_account, name="activate_account"),
    path("friends/", friendshipViews.FriendshipListView.as_view(), name="friends list"),
    path("friends/blocked/", friendshipViews.FriendshipListView.as_view(), name="blocked list"),
    path("upload_avatar/", views.UploadAvatarView.as_view(), name="upload avatar"),
    path(
        "friends/sent/",
        friendshipViews.FriendshipListView.as_view(),
        name="friend requests sent list",
    ),
    path(
        "friends/recieved/",
        friendshipViews.FriendshipListView.as_view(),
        name="friend requests recieved list",
    ),
    path(
        "friends/<str:username>/",
        friendshipViews.FriendshipView.as_view(),
        name="send friend request / delete friend request",
    ),
    path(
        "friends/accept/<str:username>/",
        friendshipViews.accept_friend_request,
        name="accept friend request",
    ),
    path("friends/block/<str:username>/", friendshipViews.block_friend, name="block user"),
    path("friends/unblock/<str:username>/", friendshipViews.unblock_friend, name="unblock user"),
]
 