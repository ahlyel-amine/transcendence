from django.urls import path
from . import views


urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('profile/<int:pk>/', views.ProfileView.as_view(), name='profile'),
    path('profiles/', views.ProfilesListView.as_view(), name='profiles'),
    # path('profile/friendship/', views.FriendListView.as_view(), name='friendship'),
]
