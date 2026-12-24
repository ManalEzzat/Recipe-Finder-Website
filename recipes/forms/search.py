from django import forms

from recipes.models import Recipe


class RecipeSearchForm(forms.Form):
    name = forms.CharField(
        required=False,
        max_length=60,
        label="Recipe name",
        widget=forms.TextInput(
            attrs={
                "placeholder": "Search by recipe name...",
                "maxlength": 60,
            }
        ),
    )
    ingredient = forms.CharField(
        required=False,
        max_length=40,
        label="Ingredient",
        widget=forms.TextInput(
            attrs={
                "placeholder": "Search by ingredient...",
                "maxlength": 40,
            }
        ),
    )
    course = forms.ChoiceField(
        required=False,
        label="Course",
        choices=[("", "All Courses")] + list(Recipe.Course.choices),
    )

    def clean_name(self):
        return self.cleaned_data.get("name", "").strip()

    def clean_ingredient(self):
        return self.cleaned_data.get("ingredient", "").strip()
