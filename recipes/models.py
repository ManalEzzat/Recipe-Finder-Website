from django.conf import settings
from django.db import models


class Recipe(models.Model):
    class Course(models.TextChoices):
        APPETIZER = "Appetizer", "Appetizer"
        MAIN_COURSE = "Main Course", "Main Course"
        DESSERT = "Dessert", "Dessert"

    name = models.CharField(max_length=60)
    course = models.CharField(max_length=20, choices=Course.choices)
    description = models.TextField()
    instructions = models.TextField()
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recipes",
    )

    def __str__(self):
        return self.name


class Ingredient(models.Model):
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name="ingredients",
    )
    name = models.CharField(max_length=100)
    quantity = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.name} - {self.recipe.name}"


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name="favorited_by",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "recipe"],
                name="unique_favorite_per_user",
            )
        ]

    def __str__(self):
        return f"{self.user} - {self.recipe.name}"
