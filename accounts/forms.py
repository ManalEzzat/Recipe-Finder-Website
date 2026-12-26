from django import forms
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm

from accounts.models import User
from accounts.validators import RecipePasswordValidator


class SignUpForm(UserCreationForm):
    email = forms.EmailField(required=True, label="Email")
    role = forms.ChoiceField(
        choices=User.Role.choices,
        initial=User.Role.USER,
        label="Role",
    )

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "email", "role")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        username_help = "3–20 characters. Letters, numbers, and underscores only."
        password_help = RecipePasswordValidator().get_help_text()

        self.fields["username"].help_text = username_help
        self.fields["username"].widget.attrs.update(
            {
                "minlength": "3",
                "maxlength": "20",
                "pattern": r"^[A-Za-z0-9_]{3,20}$",
                "title": username_help,
            }
        )
        self.fields["password1"].help_text = password_help
        self.fields["password1"].widget.attrs.update(
            {
                "minlength": "8",
                "pattern": r"(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}",
                "title": password_help,
            }
        )
        self.fields["password2"].label = "Confirm password"
        self.fields["password2"].widget.attrs.update({"minlength": "8"})

    def clean_username(self):
        username = (self.cleaned_data.get("username") or "").strip()
        if User.objects.filter(username__iexact=username).exists():
            raise forms.ValidationError("This username is already taken.")
        return username

    def clean_email(self):
        email = (self.cleaned_data.get("email") or "").strip()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("An account with this email already exists.")
        return email

    def clean_role(self):
        role = self.cleaned_data.get("role")
        allowed = {User.Role.USER, User.Role.ADMIN}
        if role not in allowed:
            raise forms.ValidationError("Choose User or Administrator.")
        return role

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data["email"]
        user.role = self.cleaned_data["role"]
        user.is_staff = False
        user.is_superuser = False
        if commit:
            user.save()
        return user


class LoginForm(AuthenticationForm):
    remember_me = forms.BooleanField(required=False, label="Remember me")

    error_messages = {
        "invalid_login": "Invalid username or password.",
        "inactive": "Invalid username or password.",
    }
