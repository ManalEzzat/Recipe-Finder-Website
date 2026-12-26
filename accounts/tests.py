from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser
from django.core.exceptions import PermissionDenied
from django.http import HttpResponse
from django.test import RequestFactory, TestCase
from django.urls import reverse

from accounts.decorators import role_required
from accounts.views import destination_for

User = get_user_model()


class AccountFlowTests(TestCase):
    def test_signup_user_and_admin(self):
        for username, role in (("cook_user", "user"), ("cook_admin", "admin")):
            response = self.client.post(
                reverse("accounts:signup"),
                {
                    "username": username,
                    "email": f"{username}@example.com",
                    "role": role,
                    "password1": "RecipeHub1",
                    "password2": "RecipeHub1",
                },
            )
            self.assertRedirects(response, reverse("accounts:login"))
            user = User.objects.get(username=username)
            self.assertEqual(user.role, role)
            self.assertFalse(user.is_staff)
            self.assertFalse(user.is_superuser)

    def test_password_mismatch_keeps_values(self):
        response = self.client.post(
            reverse("accounts:signup"),
            {
                "username": "mismatch",
                "email": "mismatch@example.com",
                "role": "user",
                "password1": "RecipeHub1",
                "password2": "RecipeHub2",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "mismatch")
        self.assertContains(response, "mismatch@example.com")
        self.assertFalse(User.objects.filter(username="mismatch").exists())

    def test_duplicate_username_and_email_ignore_case(self):
        User.objects.create_user(
            username="Taken",
            email="Taken@Example.com",
            password="RecipeHub1",
        )
        response = self.client.post(
            reverse("accounts:signup"),
            {
                "username": "taken",
                "email": "other@example.com",
                "role": "user",
                "password1": "RecipeHub1",
                "password2": "RecipeHub1",
            },
        )
        self.assertContains(response, "already taken")

        response = self.client.post(
            reverse("accounts:signup"),
            {
                "username": "fresh_name",
                "email": "taken@example.com",
                "role": "user",
                "password1": "RecipeHub1",
                "password2": "RecipeHub1",
            },
        )
        self.assertContains(response, "email already exists")

    def test_bad_login_uses_one_message(self):
        User.objects.create_user(username="ada", email="ada@example.com", password="RecipeHub1")
        response = self.client.post(
            reverse("accounts:login"),
            {"username": "ada", "password": "wrong-pass"},
        )
        self.assertContains(response, "Invalid username or password.")
        self.assertNotContains(response, "correct username")

    def test_login_redirects_by_role_and_logout_is_post_only(self):
        user = User.objects.create_user(
            username="browser",
            email="browser@example.com",
            password="RecipeHub1",
            role="user",
        )
        admin = User.objects.create_user(
            username="manager",
            email="manager@example.com",
            password="RecipeHub1",
            role="admin",
        )

        self.client.login(username="browser", password="RecipeHub1")
        response = self.client.get(reverse("accounts:login"))
        self.assertRedirects(response, destination_for(user), fetch_redirect_response=False)
        response = self.client.get(reverse("accounts:logout"))
        self.assertEqual(response.status_code, 405)
        response = self.client.post(reverse("accounts:logout"))
        self.assertRedirects(response, reverse("accounts:login"))

        self.client.login(username="manager", password="RecipeHub1")
        response = self.client.get(reverse("accounts:signup"))
        self.assertRedirects(response, destination_for(admin), fetch_redirect_response=False)
        self.assertTrue(user.pk and admin.pk)


class LiveCheckEndpointTests(TestCase):
    def setUp(self):
        User.objects.create_user(
            username="ChefAda",
            email="Ada@Example.com",
            password="RecipeHub1",
            role="user",
        )

    def test_check_username_returns_taken_status_case_insensitively(self):
        url = reverse("accounts:check_username")

        taken_response = self.client.get(url, {"username": "chefada"})
        self.assertEqual(taken_response.status_code, 200)
        self.assertEqual(taken_response.json(), {"taken": True})

        free_response = self.client.get(url, {"username": "new_chef"})
        self.assertEqual(free_response.status_code, 200)
        self.assertEqual(free_response.json(), {"taken": False})

        empty_response = self.client.get(url, {"username": "   "})
        self.assertEqual(empty_response.status_code, 200)
        self.assertEqual(empty_response.json(), {"taken": False})

    def test_check_email_returns_taken_status_case_insensitively(self):
        url = reverse("accounts:check_email")

        taken_response = self.client.get(url, {"email": "ada@example.com"})
        self.assertEqual(taken_response.status_code, 200)
        self.assertEqual(taken_response.json(), {"taken": True})

        free_response = self.client.get(url, {"email": "new@example.com"})
        self.assertEqual(free_response.status_code, 200)
        self.assertEqual(free_response.json(), {"taken": False})

        empty_response = self.client.get(url, {"email": "   "})
        self.assertEqual(empty_response.status_code, 200)
        self.assertEqual(empty_response.json(), {"taken": False})


class RoleRequiredDecoratorTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.regular_user = User.objects.create_user(
            username="regular_cook",
            email="regular@example.com",
            password="RecipeHub1",
            role="user",
        )
        self.admin_user = User.objects.create_user(
            username="admin_cook",
            email="admin@example.com",
            password="RecipeHub1",
            role="admin",
        )

    def test_role_required_redirects_guest_to_login(self):
        @role_required("user")
        def sample_view(request):
            return HttpResponse("ok")

        request = self.factory.get("/protected/")
        request.user = AnonymousUser()
        response = sample_view(request)
        self.assertEqual(response.status_code, 302)
        self.assertIn(reverse("accounts:login"), response.url)

    def test_role_required_denies_wrong_role_and_allows_right_role(self):
        @role_required("user")
        def user_only_view(request):
            return HttpResponse("ok")

        wrong_request = self.factory.get("/protected/")
        wrong_request.user = self.admin_user
        with self.assertRaises(PermissionDenied):
            user_only_view(wrong_request)

        right_request = self.factory.get("/protected/")
        right_request.user = self.regular_user
        response = user_only_view(right_request)
        self.assertEqual(response.status_code, 200)

    def test_favorites_view_enforces_user_role(self):
        url = reverse("recipes:favorites")

        guest_response = self.client.get(url)
        self.assertRedirects(guest_response, f"{reverse('accounts:login')}?next={url}")

        self.client.force_login(self.admin_user)
        admin_response = self.client.get(url)
        self.assertEqual(admin_response.status_code, 403)

        self.client.force_login(self.regular_user)
        user_response = self.client.get(url)
        self.assertEqual(user_response.status_code, 200)
