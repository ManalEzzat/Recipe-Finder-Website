from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from accounts.decorators import role_required
from recipes.models import Favorite, Recipe
from recipes.services.favorites import add_favorite, remove_favorite


@role_required("user")
def favorites(request):
    user_favorites = (
        Favorite.objects.filter(user=request.user)
        .select_related("recipe")
        .prefetch_related("recipe__ingredients")
        .order_by("recipe__name")
    )
    return render(request, "recipes/favorites.html", {"favorites": user_favorites})


@role_required("user")
@require_POST
def favorite_add(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    _, created = add_favorite(request.user, recipe)
    if created:
        messages.success(request, f'"{recipe.name}" was added to your favorites.')
    else:
        messages.info(request, f'"{recipe.name}" is already in your favorites.')
    return redirect("recipes:favorites")


@role_required("user")
@require_POST
def favorite_remove(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    deleted_count = remove_favorite(request.user, recipe)
    if deleted_count > 0:
        messages.success(request, f'"{recipe.name}" was removed from your favorites.')
    else:
        messages.info(request, f'"{recipe.name}" was not in your favorites.')
    return redirect("recipes:favorites")