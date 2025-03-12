from django.contrib import admin

from .models import Friendship, Profile, Stats, User


class UserAdmin(admin.ModelAdmin):
    list_display = ["username", "email", "is_active", "is_staff"]
    search_fields = ["username", "email"]


admin.site.register(User, UserAdmin)
admin.site.register(Profile)
admin.site.register(Friendship)
admin.site.register(Stats)
