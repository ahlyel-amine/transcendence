from django.urls import path
from two_factor_apis.views import (
    backup_codes_view,
    twofa_disable,
    twofa_setup,
    twofa_stat,
    twofa_verify,
)

urlpatterns = [
    path("api/2fa_stat/", twofa_stat, name="2fa_stat"),
    path("api/2fa_setup/<str:username>/", twofa_setup, name="2fa_setup"),
    path("api/2fa_backup/<str:username>/", backup_codes_view, name="backup_codes"),
    path("api/2fa_disable/", twofa_disable, name="2fa_disable"),
    path("api/2fa_verification/", twofa_verify, name="validator"),
]
