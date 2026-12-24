from django import forms
from django.core.exceptions import ValidationError
from django.forms import BaseInlineFormSet, inlineformset_factory

from recipes.models import Ingredient, Recipe


class IngredientForm(forms.ModelForm):
    class Meta:
        model = Ingredient
        fields = ["name", "quantity"]
        widgets = {
            "name": forms.TextInput(attrs={"placeholder": "Ingredient name", "maxlength": 40}),
            "quantity": forms.TextInput(attrs={"placeholder": "Quantity (e.g. 2 cups)"}),
        }
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Django would otherwise set maxlength=100 from the model
        self.fields["name"].widget.attrs.update({"minlength": 2, "maxlength": 40})

    def clean_name(self):
        name = self.cleaned_data["name"].strip()

        if len(name) < 2 or len(name) > 40:
            raise ValidationError("Ingredient name must be between 2 and 40 characters.")

        return name


class BaseIngredientFormSet(BaseInlineFormSet):
    def clean(self):
        super().clean()

        # If any single form already has errors, show those first.
        if any(self.errors):
            return

        seen = set()
        for form in self.forms:
            cleaned = getattr(form, "cleaned_data", None)
            if not cleaned or cleaned.get("DELETE"):
                continue

            name = cleaned.get("name")
            if not name:
                continue

            key = name.lower()
            if key in seen:
                raise ValidationError(
                    "Ingredient names must be unique within a recipe (case-insensitive)."
                )
            seen.add(key)


IngredientFormSet = inlineformset_factory(
    Recipe,
    Ingredient,
    form=IngredientForm,
    formset=BaseIngredientFormSet,
    extra=0,
    min_num=1,
    validate_min=True,
    can_delete=True,
)