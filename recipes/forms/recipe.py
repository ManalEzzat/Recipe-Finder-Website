from django import forms

from recipes.models import Recipe


class RecipeForm(forms.ModelForm):
    class Meta:
        model = Recipe
        fields = ["name", "course", "description", "instructions"]
        widgets = {
            "name": forms.TextInput(attrs={"placeholder": "Recipe name", "minlength": 3, "maxlength": 60}),
            "description": forms.Textarea(attrs={"rows": 3, "minlength": 20, "placeholder": "Short description"}),
            "instructions": forms.Textarea(attrs={"rows": 6, "minlength": 20, "placeholder": "Step-by-step instructions (at least 20 characters)"}),
        }

    def clean_name(self):
        name = self.cleaned_data["name"].strip()

        if len(name) < 3:
            raise forms.ValidationError("Recipe name must be at least 3 characters.")

        duplicates = Recipe.objects.filter(name__iexact=name)
        if self.instance.pk:
            duplicates = duplicates.exclude(pk=self.instance.pk)
        if duplicates.exists():
            raise forms.ValidationError("A recipe with this name already exists.")

        return name
    def clean_instructions(self):
        instructions = self.cleaned_data["instructions"].strip()
        if len(instructions) < 20:
            raise forms.ValidationError("Instructions must be at least 20 characters.")
        return instructions