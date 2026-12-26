from recipes.models import Recipe


def search_recipes(cleaned_data):
    """Filter recipes by optional name, ingredient, and course values."""
    recipes = (
        Recipe.objects.select_related("created_by")
        .prefetch_related("ingredients")
        .order_by("name")
    )

    name = cleaned_data.get("name", "").strip()
    ingredient = cleaned_data.get("ingredient", "").strip()
    course = cleaned_data.get("course", "").strip()

    if name:
        recipes = recipes.filter(name__icontains=name)

    if ingredient:
        recipes = recipes.filter(ingredients__name__icontains=ingredient).distinct()

    if course:
        recipes = recipes.filter(course=course)

    return recipes
