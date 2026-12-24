from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from recipes.models import Ingredient, Recipe


class HomePageTests(TestCase):
    def test_home_page_loads(self):
        response = self.client.get(reverse("recipes:home"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "home.html")

    def test_home_page_shows_recipe_from_database(self):
        user = User.objects.create_user(username="cook", password="Test-pass-12345")
        Recipe.objects.create(
            name="Tomato Soup",
            course=Recipe.Course.APPETIZER,
            description="A simple and comforting tomato soup.",
            instructions="Cook the tomatoes, blend until smooth, and serve warm.",
            created_by=user,
        )
        response = self.client.get(reverse("recipes:home"))
        self.assertContains(response, "Tomato Soup")


class AdminRecipeTests(TestCase):
    def setUp(self):
        self.regular_user = User.objects.create_user(
            username="regular_user",
            email="user@example.com",
            password="RecipeHub1",
            role=User.Role.USER,
        )
        self.admin_user = User.objects.create_user(
            username="admin_user",
            email="admin@example.com",
            password="RecipeHub1",
            role=User.Role.ADMIN,
        )

    def test_admin_dashboard_access_control(self):
        url = reverse("recipes:admin_recipe_list")

        guest_response = self.client.get(url)
        self.assertRedirects(guest_response, f"{reverse('accounts:login')}?next={url}")

        self.client.force_login(self.regular_user)
        user_response = self.client.get(url)
        self.assertEqual(user_response.status_code, 403)

        self.client.force_login(self.admin_user)
        admin_response = self.client.get(url)
        self.assertEqual(admin_response.status_code, 200)
        self.assertTemplateUsed(admin_response, "recipes/admin/dashboard.html")
        self.assertContains(admin_response, "Admin Dashboard")
        self.assertContains(admin_response, reverse("recipes:admin_recipe_add"))

    def test_admin_can_add_edit_and_delete_recipe(self):
        self.client.force_login(self.admin_user)

        add_url = reverse("recipes:admin_recipe_add")
        self.assertEqual(self.client.get(add_url).status_code, 200)

        add_response = self.client.post(
            add_url,
            {
                "name": "Egyptian Koshary",
                "course": Recipe.Course.MAIN_COURSE,
                "description": "Classic Egyptian street food with rice, pasta, and lentils.",
                "instructions": "Cook rice, lentils, and pasta separately, then top with tomato sauce.",
                "ingredients-TOTAL_FORMS": "1",
                "ingredients-INITIAL_FORMS": "0",
                "ingredients-MIN_NUM_FORMS": "1",
                "ingredients-MAX_NUM_FORMS": "1000",
                "ingredients-0-name": "Lentils",
                "ingredients-0-quantity": "1 cup",
            },
        )
        self.assertRedirects(add_response, reverse("recipes:admin_recipe_list"))
        recipe = Recipe.objects.get(name="Egyptian Koshary")
        ingredient = recipe.ingredients.get()
        self.assertEqual(ingredient.name, "Lentils")

        edit_url = reverse("recipes:admin_recipe_edit", args=[recipe.pk])
        self.assertEqual(self.client.get(edit_url).status_code, 200)

        edit_response = self.client.post(
            edit_url,
            {
                "name": "Classic Koshary",
                "course": Recipe.Course.MAIN_COURSE,
                "description": "Updated description for classic Egyptian Koshary dish.",
                "instructions": "Layer rice, pasta, lentils, chickpeas, tomato sauce, and crispy onions.",
                "ingredients-TOTAL_FORMS": "1",
                "ingredients-INITIAL_FORMS": "1",
                "ingredients-MIN_NUM_FORMS": "1",
                "ingredients-MAX_NUM_FORMS": "1000",
                "ingredients-0-id": str(ingredient.pk),
                "ingredients-0-recipe": str(recipe.pk),
                "ingredients-0-name": "Brown Lentils",
                "ingredients-0-quantity": "2 cups",
            },
        )
        self.assertRedirects(edit_response, reverse("recipes:admin_recipe_list"))
        recipe.refresh_from_db()
        self.assertEqual(recipe.name, "Classic Koshary")
        self.assertEqual(Ingredient.objects.get(pk=ingredient.pk).name, "Brown Lentils")

        delete_url = reverse("recipes:admin_recipe_delete", args=[recipe.pk])
        self.assertEqual(self.client.get(delete_url).status_code, 200)

        delete_response = self.client.post(delete_url)
        self.assertRedirects(delete_response, reverse("recipes:admin_recipe_list"))
        self.assertFalse(Recipe.objects.filter(pk=recipe.pk).exists())
        self.assertFalse(Ingredient.objects.filter(pk=ingredient.pk).exists())

