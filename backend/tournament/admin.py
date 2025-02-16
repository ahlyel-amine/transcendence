from django.contrib import admin

from .models import Bracket, Tournament

admin.site.register(Tournament)
admin.site.register(Bracket)