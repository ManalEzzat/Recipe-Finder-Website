import re

from django.core.exceptions import ValidationError


class RecipePasswordValidator:
    """Require 8+ characters with an uppercase letter, a lowercase letter, and a digit."""

    message = (
        "Password must be at least 8 characters and include an uppercase letter, "
        "a lowercase letter, and a number."
    )

    def validate(self, password, user=None):
        if (
            len(password) < 8
            or re.search(r"[A-Z]", password) is None
            or re.search(r"[a-z]", password) is None
            or re.search(r"\d", password) is None
        ):
            raise ValidationError(self.message, code="password_complexity")

    def get_help_text(self):
        return self.message
