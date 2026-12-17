from django.shortcuts import render
from recipes.models import Recipe


def home(request):
    recipes = (
        Recipe.objects.select_related("created_by")
        .prefetch_related("ingredients")
        .order_by("-id")
    )
    return render(request, "home.html", {"recipes": recipes})
