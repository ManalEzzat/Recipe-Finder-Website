from django.urls import path

from recipes.views.admin_recipes import (
    admin_recipe_add,
    admin_recipe_delete,
    admin_recipe_edit,
    admin_recipe_list,
    check_recipe_name,
)
from recipes.views.browse import recipe_browse
from recipes.views.details import recipe_details
from recipes.views.favorites import favorite_add, favorite_remove, favorites
from recipes.views.home import home

app_name = "recipes"

urlpatterns = [
    path("", home, name="home"),
    path("recipes/", recipe_browse, name="recipe_browse"),
    path("recipes/<int:pk>/", recipe_details, name="recipe_details"),
    path("favorites/", favorites, name="favorites"),
    path("favorites/<int:pk>/add/", favorite_add, name="favorite_add"),
    path("favorites/<int:pk>/remove/", favorite_remove, name="favorite_remove"),
    path("manage/recipes/", admin_recipe_list, name="admin_recipe_list"),
    path("manage/recipes/new/", admin_recipe_add, name="admin_recipe_add"),
    path("manage/recipes/<int:pk>/edit/", admin_recipe_edit, name="admin_recipe_edit"),
    path("manage/recipes/<int:pk>/delete/", admin_recipe_delete, name="admin_recipe_delete"),
    path("manage/recipes/check-name/", check_recipe_name, name="check_recipe_name"),
]
