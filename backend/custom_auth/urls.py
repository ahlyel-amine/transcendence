from django.urls import path

from . import views

urlpatterns = [
    path("login/", views.loginView.as_view(), name="login"),
    path("logout/", views.logoutView, name="logout"),
    path("reset_password/", views.ResetPasswordView.as_view(), name="reset_password"),
    path(
        "reset_password_confirm/",
        views.ResetPasswordConfirmView.as_view(),
        name="reset_password_confirm",
    ),
    path(
        "change_password/",
        views.ChangePasswordView.as_view(),
        name="change_password",
    ),
    path("refresh/", views.RefreshTokenView.as_view(), name="refresh"),
]
