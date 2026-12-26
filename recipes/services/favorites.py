from recipes.models import Favorite


def is_favorite(user, recipe):
    return Favorite.objects.filter(user=user, recipe=recipe).exists()


def add_favorite(user, recipe):
    return Favorite.objects.get_or_create(user=user, recipe=recipe)


def remove_favorite(user, recipe):
    deleted_count, _ = Favorite.objects.filter(user=user, recipe=recipe).delete()
    return deleted_count