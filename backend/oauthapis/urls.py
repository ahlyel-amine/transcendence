from django.urls import include, path

from .views import OauthProviderCallbackView, OauthProviderLoginView

urlpatterns = [
    path("oauth/", include("oauth2_provider.urls", namespace="oauth2_provider")),
    path(
        "api/oauth/<str:param>/login/",
        OauthProviderLoginView.as_view(),
        name="github_login",
    ),
    path(
        "api/oauth/<str:param>/callback/",
        OauthProviderCallbackView.as_view(),
        name="github_callback",
    ),
]
