from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from recipes.models import Recipe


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
