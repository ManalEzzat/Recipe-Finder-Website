from django import forms
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods

from recipes.models import Recipe
from recipes.services.favorites import add_favorite, is_favorite, remove_favorite


class FavoriteActionForm(forms.Form):
    action = forms.ChoiceField(choices=[("add", "Add"), ("remove", "Remove")])


@login_required
@require_http_methods(["GET", "POST"])
def recipe_details(request, pk):
    if request.user.role != "user":
        raise PermissionDenied

    recipe = get_object_or_404(Recipe, pk=pk)

    if request.method == "POST":
        form = FavoriteActionForm(request.POST)
        if not form.is_valid():
            messages.error(request, "Invalid request.")
        elif form.cleaned_data["action"] == "add":
            add_favorite(request.user, recipe)
            messages.success(request, "Recipe added to your favorites.")
        else:
            remove_favorite(request.user, recipe)
            messages.success(request, "Recipe removed from your favorites.")
        return redirect("recipes:recipe_details", pk=recipe.pk)

    return render(request, "recipes/details.html", {
        "recipe": recipe,
        "ingredients": recipe.ingredients.all(),
        "is_favorite": is_favorite(request.user, recipe),
    })
