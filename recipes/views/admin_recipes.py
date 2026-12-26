from django.contrib import messages
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET, require_http_methods

from accounts.decorators import role_required
from recipes.forms.ingredient import IngredientFormSet
from recipes.forms.recipe import RecipeForm
from recipes.models import Recipe


@role_required("admin")
@require_GET
def check_recipe_name(request):
    name = request.GET.get("name", "").strip()
    recipes = Recipe.objects.filter(name__iexact=name)
    exclude = request.GET.get("exclude", "")
    if exclude.isdecimal():
        recipes = recipes.exclude(pk=int(exclude))
    return JsonResponse({"taken": recipes.exists()})


@role_required("admin")
def admin_recipe_list(request):
    recipes = (
        Recipe.objects.select_related("created_by")
        .prefetch_related("ingredients")
        .order_by("name")
    )
    context = {
        "recipes": recipes,
        "total_recipes": recipes.count(),
        "appetizer_count": recipes.filter(course=Recipe.Course.APPETIZER).count(),
        "main_count": recipes.filter(course=Recipe.Course.MAIN_COURSE).count(),
        "dessert_count": recipes.filter(course=Recipe.Course.DESSERT).count(),
    }
    return render(request, "recipes/admin/dashboard.html", context)

@role_required("admin")
@require_http_methods(["GET", "POST"])
def admin_recipe_add(request):
    if request.method == "POST":
        form = RecipeForm(request.POST)
        formset = IngredientFormSet(request.POST, instance=Recipe())

        form_ok = form.is_valid()
        formset_ok = formset.is_valid()

        if form_ok and formset_ok:
            with transaction.atomic():
                recipe = form.save(commit=False)
                recipe.created_by = request.user
                recipe.save()
                formset.instance = recipe
                formset.save()
            messages.success(request, f'Recipe "{recipe.name}" was added.')
            return redirect("recipes:admin_recipe_list")
    else:
        form = RecipeForm()
        formset = IngredientFormSet(instance=Recipe())

    return render(
        request,
        "recipes/admin/recipe_form.html",
        {"form": form, "formset": formset, "page_title": "Add recipe", "is_edit": False},
    )


@role_required("admin")
@require_http_methods(["GET", "POST"])
def admin_recipe_edit(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)

    if request.method == "POST":
        form = RecipeForm(request.POST, instance=recipe)
        formset = IngredientFormSet(request.POST, instance=recipe)

        form_ok = form.is_valid()
        formset_ok = formset.is_valid()

        if form_ok and formset_ok:
            with transaction.atomic():
                form.save()
                formset.save()
            messages.success(request, f'Recipe "{recipe.name}" was updated.')
            return redirect("recipes:admin_recipe_list")
    else:
        form = RecipeForm(instance=recipe)
        formset = IngredientFormSet(instance=recipe)

    return render(
        request,
        "recipes/admin/recipe_form.html",
        {
            "form": form,
            "formset": formset,
            "recipe": recipe,
            "page_title": "Edit recipe",
            "is_edit": True,
        },
    )


@role_required("admin")
@require_http_methods(["GET", "POST"])
def admin_recipe_delete(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)

    if request.method == "POST":
        name = recipe.name
        recipe.delete()
        messages.success(request, f'Recipe "{name}" was deleted.')
        return redirect("recipes:admin_recipe_list")

    return render(
        request,
        "recipes/admin/recipe_confirm_delete.html",
        {
            "recipe": recipe,
            "ingredient_count": recipe.ingredients.count(),
            "favorite_count": recipe.favorited_by.count(),
        },
    )