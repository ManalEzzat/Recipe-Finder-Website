from django.urls import path

from accounts.views import (
    RecipeLoginView,
    check_email,
    check_username,
    logout_view,
    signup,
)

app_name = "accounts"

urlpatterns = [
    path("signup/", signup, name="signup"),
    path("login/", RecipeLoginView.as_view(), name="login"),
    path("logout/", logout_view, name="logout"),
    path("check-username/", check_username, name="check_username"),
    path("check-email/", check_email, name="check_email"),
]
