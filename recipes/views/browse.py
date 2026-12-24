from django.contrib.auth.decorators import login_required
from django.shortcuts import render

from accounts.decorators import role_required
from recipes.forms.search import RecipeSearchForm
from recipes.models import Recipe
from recipes.services.browse import search_recipes


@login_required
@role_required("user")
def recipe_browse(request):
    form = RecipeSearchForm(request.GET)

    if form.is_valid():
        recipes = search_recipes(form.cleaned_data)
        has_filters = any(
            form.cleaned_data.get(field) for field in ("name", "ingredient", "course")
        )
    else:
        recipes = Recipe.objects.none()
        has_filters = any(
            request.GET.get(field, "").strip()
            for field in ("name", "ingredient", "course")
        )

    context = {
        "recipes": recipes,
        "form": form,
        "result_count": recipes.count(),
        "has_filters": has_filters,
    }
    return render(request, "recipes/browse.html", context)
