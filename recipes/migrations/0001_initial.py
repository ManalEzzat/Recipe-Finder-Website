# Initial migration for the recipe domain models.
import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Recipe",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=60)),
                ("course", models.CharField(
                    choices=[
                        ("Appetizer", "Appetizer"),
                        ("Main Course", "Main Course"),
                        ("Dessert", "Dessert"),
                    ],
                    max_length=20,
                )),
                ("description", models.TextField()),
                ("instructions", models.TextField()),
                ("created_by", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="recipes",
                    to=settings.AUTH_USER_MODEL,
                )),
            ],
        ),
        migrations.CreateModel(
            name="Ingredient",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=100)),
                ("quantity", models.CharField(max_length=100)),
                ("recipe", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="ingredients",
                    to="recipes.recipe",
                )),
            ],
        ),
        migrations.CreateModel(
            name="Favorite",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("user", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="favorites",
                    to=settings.AUTH_USER_MODEL,
                )),
                ("recipe", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="favorited_by",
                    to="recipes.recipe",
                )),
            ],
            options={
                "constraints": [
                    models.UniqueConstraint(
                        fields=("user", "recipe"),
                        name="unique_favorite_per_user",
                    ),
                ],
            },
        ),
    ]
