from django.urls import path
from . import views
from .signals import activate_account

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('profile/<int:pk>/', views.ProfileView.as_view(), name='profile'),
    path('profiles/', views.ProfilesListView.as_view(), name='profiles'),
     path('activate/<uidb64>/<token>/', activate_account, name='activate_account'),
    # path('profile/friendship/', views.FriendListView.as_view(), name='friendship'),
]
