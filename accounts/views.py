from django.contrib import messages
from django.contrib.auth import login as auth_login
from django.contrib.auth import logout
from django.contrib.auth.views import LoginView
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.urls import reverse
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from accounts.forms import LoginForm, SignUpForm
from accounts.models import User


def destination_for(user):
    """Send a regular user to Browse and an admin to recipe management."""
    if getattr(user, "role", None) == User.Role.ADMIN:
        return reverse("recipes:admin_recipe_list")
    return reverse("recipes:recipe_browse")


class RecipeLoginView(LoginView):
    template_name = "accounts/login.html"
    authentication_form = LoginForm
    redirect_authenticated_user = True

    def form_valid(self, form):
        auth_login(self.request, form.get_user())
         # Remembered: two weeks. Otherwise: ends when the browser closes.
        remember = form.cleaned_data["remember_me"]
        self.request.session.set_expiry(60 * 60 * 24 * 14 if remember else 0)
        messages.success(self.request, "You are now logged in.")
        return redirect(self.get_success_url())

    def get_success_url(self):
        return destination_for(self.request.user)


@require_http_methods(["GET", "POST"])
def signup(request):
    if request.user.is_authenticated:
        return redirect(destination_for(request.user))

    form = SignUpForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Account created. You can log in now.")
        return redirect("accounts:login")

    return render(request, "accounts/signup.html", {"form": form})


@require_POST
def logout_view(request):
    logout(request)
    messages.success(request, "You have been logged out.")
    return redirect("accounts:login")


@require_GET
def check_username(request):
    value = request.GET.get("username", "").strip()
    if not value:
        return JsonResponse({"taken": False})
    taken = User.objects.filter(username__iexact=value).exists()
    return JsonResponse({"taken": taken})


@require_GET
def check_email(request):
    value = request.GET.get("email", "").strip()
    if not value:
        return JsonResponse({"taken": False})
    taken = User.objects.filter(email__iexact=value).exists()
    return JsonResponse({"taken": taken})
