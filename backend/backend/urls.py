from django.contrib import admin
from django.urls import include, path, re_path
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework import permissions

schema_view = get_schema_view(
    openapi.Info(
        title="ft_transcendence API",
        default_version="v1",
        description="API documentation for ft_transcendence",
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(email="contact@authapi.local"),
        license=openapi.License(name="BSD License"),
    ),
    public=True,
    permission_classes=(permissions.AllowAny,),
)

urlpatterns = [
    path("", include("chat_app.urls")),
    path("", include("oauthapis.urls")),
    path("admin/", admin.site.urls),
    path("api/2fa/", include("two_factor_apis.urls")),
    path("api/", include("profiles.urls")),
    path("api/", include("notification.urls")),
    path("api/auth/", include("custom_auth.urls"), name="login"),
    path("api/", include("game.urls")),
    re_path(
        r"^swagger(?P<format>\.json|\.yaml)$",
        schema_view.without_ui(cache_timeout=0),
        name="schema-json",
    ),
    path(
        "swagger/",
        schema_view.with_ui("swagger", cache_timeout=0),
        name="schema-swagger-ui",
    ),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
    path("", include("django_prometheus.urls")),
]
