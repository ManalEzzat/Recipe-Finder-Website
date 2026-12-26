from django.contrib.auth.decorators import login_required
from django.shortcuts import render
from django.core.paginator import Paginator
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
    page_obj = Paginator(recipes, 6).get_page(request.GET.get("page"))
    # Keep the search filters in the page links.
    params = request.GET.copy()
    params.pop("page", None)

    context = {
        "recipes": page_obj,
        "page_obj": page_obj,
        "filter_query": params.urlencode(),
        "form": form,
        "result_count": page_obj.paginator.count,
        "has_filters": has_filters,
    }
    return render(request, "recipes/browse.html", context)
