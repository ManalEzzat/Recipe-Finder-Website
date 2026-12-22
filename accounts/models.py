from django.contrib.auth.models import AbstractUser
from django.core.validators import MinLengthValidator, RegexValidator
from django.db import models
from django.db.models.functions import Lower


class User(AbstractUser):
    class Role(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Administrator"

    username = models.CharField(
        "username",
        max_length=20,
        unique=True,
        validators=[
            MinLengthValidator(3),
            RegexValidator(
                regex=r"^[A-Za-z0-9_]{3,20}$",
                message=(
                    "Username must be 3–20 characters and use only letters, "
                    "numbers, and underscores."
                ),
            ),
        ],
        error_messages={"unique": "This username is already taken."},
    )
    email = models.EmailField("email address")
    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("username"),
                name="accounts_username_ci_unique",
            ),
            models.UniqueConstraint(
                Lower("email"),
                name="accounts_email_ci_unique",
            ),
        ]

    def __str__(self):
        return self.username
