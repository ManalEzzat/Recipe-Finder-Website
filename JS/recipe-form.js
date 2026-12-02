/* recipe-form.js - Add / Edit Recipe page (admin only).
   Add mode:  recipe-form.html
   Edit mode: recipe-form.html?id=3
   Uses: getById, find, insert, update (storage.js), guardPage, getSession (auth.js)
         and checkNotOnlySpaces, sameText (validation.js).
   Load order in recipe-form.html: storage.js -> auth.js -> validation.js -> nav.js -> recipe-form.js

   Validation in two layers (see the README):
   - HTML5 attributes (required, minlength, maxlength) are written in recipe-form.html
     and in createIngredientRow() for the rows made by JavaScript.
   - JavaScript only checks what attributes cannot: a unique recipe name, the same
     ingredient twice, and text that is only spaces (the shared checkNotOnlySpaces). */

// Table name WITHOUT the prefix: storage.js adds "recipeFinder_" by itself
const FORM_RECIPES_TABLE = 'recipes';

// The recipe being edited, or null in Add mode
let editingRecipe = null;

const recipeForm = document.getElementById('recipeForm');
const recipeName = document.getElementById('recipeName');
const courseSelect = document.getElementById('courseSelect');
const instructions = document.getElementById('instructions');
const ingredientsContainer = document.getElementById('ingredientsContainer');
const formMessage = document.getElementById('formMessage');

document.addEventListener('DOMContentLoaded', startPage);

function startPage() {
  // 1) Page guard first. A guest goes to login, a user goes to his own page.
  //    If it passes, it also shows the <main hidden> content.
  const session = guardPage('admin');
  if (!session) return;

  // 2) Add mode or Edit mode (the id comes from the query string)
  const idText = new URLSearchParams(window.location.search).get('id');
  if (idText === null) {
    createIngredientRow(); // Add mode: the form starts with one ingredient row
  } else {
    editingRecipe = getById(FORM_RECIPES_TABLE, idText);
    if (editingRecipe === null) {
      // Bad id: show "not found" instead of a blank page
      document.getElementById('formCard').hidden = true;
      document.getElementById('notFound').hidden = false;
      return;
    }
    fillFormForEdit();
  }

  // 3) Events (no inline handlers in the HTML)
  // The checks run on input and change, and again on submit
  const events = ['input', 'change'];
  for (let i = 0; i < events.length; i++) {
    recipeName.addEventListener(events[i], checkName);
    instructions.addEventListener(events[i], function () {
      checkNotOnlySpaces(instructions);
    });
    ingredientsContainer.addEventListener(events[i], checkIngredientRows);
  }

  document.getElementById('addIngredientBtn').addEventListener('click', addIngredient);
  ingredientsContainer.addEventListener('click', removeIngredient);
  recipeForm.addEventListener('submit', handleSubmit);
}

/* ---------- Edit mode ---------- */

function fillFormForEdit() {
  document.title = 'Recipe Management - Edit Recipe';
  document.getElementById('formTitle').textContent = 'Edit Recipe';

  recipeName.value = editingRecipe.name;
  courseSelect.value = editingRecipe.course;
  instructions.value = editingRecipe.description;

  // One row for every saved ingredient
  for (let i = 0; i < editingRecipe.ingredients.length; i++) {
    const item = editingRecipe.ingredients[i];
    createIngredientRow(item.name, item.quantity);
  }
}

/* ---------- Ingredient rows ---------- */

// Rows made by JavaScript carry the same HTML5 attributes as any other field
function createIngredientRow(name, quantity) {
  const row = document.createElement('div');
  row.className = 'ingredient-row';

  const nameField = document.createElement('input');
  nameField.type = 'text';
  nameField.className = 'ing-name';
  nameField.placeholder = 'Ingredient name (e.g., Rice)';
  nameField.required = true;
  nameField.minLength = 2;
  nameField.maxLength = 40;
  nameField.setAttribute('aria-label', 'Ingredient name');
  nameField.style.flex = '2';
  if (name !== undefined) nameField.value = name;

  const quantityField = document.createElement('input');
  quantityField.type = 'text';
  quantityField.className = 'ing-qty';
  quantityField.placeholder = 'Quantity (e.g., 2 cups)';
  quantityField.required = true;
  quantityField.setAttribute('aria-label', 'Ingredient quantity');
  quantityField.style.flex = '1';
  if (quantity !== undefined) quantityField.value = quantity;

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'btn-remove-ing';
  removeButton.textContent = 'Remove';

  row.appendChild(nameField);
  row.appendChild(quantityField);
  row.appendChild(removeButton);
  ingredientsContainer.appendChild(row);

  updateRemoveButtons();
  return row;
}

// The last remaining row can't be removed, so its Remove button is hidden
function updateRemoveButtons() {
  const rows = ingredientsContainer.querySelectorAll('.ingredient-row');
  for (let i = 0; i < rows.length; i++) {
    rows[i].querySelector('.btn-remove-ing').hidden = (rows.length === 1);
  }
}

function addIngredient() {
  const row = createIngredientRow();
  row.querySelector('.ing-name').focus();
}

function removeIngredient(event) {
  if (!event.target.classList.contains('btn-remove-ing')) return;

  const rows = ingredientsContainer.querySelectorAll('.ingredient-row');
  if (rows.length <= 1) return; // a recipe always has at least one ingredient

  event.target.parentNode.remove();
  updateRemoveButtons();
  checkIngredientRows(); // removing a duplicate row may clear its error
}

/* ---------- JavaScript validation (only what HTML5 attributes cannot do) ---------- */

// Text that is only spaces: checkNotOnlySpaces() from the shared validation.js.
// It returns false for empty text too, but an empty field is already stopped by "required".

// The recipe name must be unique (ignoring case), skipping the recipe being edited
function checkName() {
  if (!checkNotOnlySpaces(recipeName)) return false;

  const sameName = find(FORM_RECIPES_TABLE, function (recipe) {
    const isOther = (editingRecipe === null || recipe.id !== editingRecipe.id);
    return isOther && sameText(recipe.name, recipeName.value);
  });

  if (sameName.length > 0) {
    recipeName.setCustomValidity('A recipe with this name already exists.');
    return false;
  }
  recipeName.setCustomValidity('');
  return true;
}

// Ingredient rows: no text of only spaces, and the same ingredient can't appear twice
function checkIngredientRows() {
  let allGood = true;

  const nameFields = ingredientsContainer.querySelectorAll('.ing-name');
  for (let i = 0; i < nameFields.length; i++) {
    const field = nameFields[i];
    if (!checkNotOnlySpaces(field)) {
      allGood = false;
      continue;
    }

    // Is the same name already written in a row above this one?
    for (let j = 0; j < i; j++) {
      if (sameText(nameFields[j].value, field.value)) {
        field.setCustomValidity('This ingredient is already in the recipe.');
        allGood = false;
        break;
      }
    }
  }

  const quantityFields = ingredientsContainer.querySelectorAll('.ing-qty');
  for (let i = 0; i < quantityFields.length; i++) {
    if (!checkNotOnlySpaces(quantityFields[i])) allGood = false;
  }

  return allGood;
}

/* ---------- Saving ---------- */

function handleSubmit(event) {
  event.preventDefault();
  formMessage.hidden = true;

  // Run the JavaScript checks again on submit
  const nameOk = checkName();
  const rowsOk = checkIngredientRows();
  const descriptionOk = checkNotOnlySpaces(instructions);

  if (!nameOk || !rowsOk || !descriptionOk) {
    recipeForm.reportValidity(); // the browser shows our message
    return;
  }

  saveRecipe();
}

function saveRecipe() {
  // Permission check inside the function, not only by the page guard
  const session = getSession();
  if (!session || session.role !== 'admin') return;

  // trim every text value before saving
  const ingredients = [];
  const rows = ingredientsContainer.querySelectorAll('.ingredient-row');
  for (let i = 0; i < rows.length; i++) {
    ingredients.push({
      name: rows[i].querySelector('.ing-name').value.trim(),
      quantity: rows[i].querySelector('.ing-qty').value.trim()
    });
  }

  const recipeData = {
    name: recipeName.value.trim(),
    course: courseSelect.value,
    ingredients: ingredients,
    description: instructions.value.trim()
  };

  if (editingRecipe !== null) {
    // Edit: the recipe is changed in place, its id and createdBy never change
    const updated = update(FORM_RECIPES_TABLE, editingRecipe.id, recipeData);
    if (updated === null) {
      showMessage('Could not save. The recipe may have been deleted.', 'error');
      return;
    }
    editingRecipe = updated;
    showMessage('Recipe updated successfully.', 'success');
  } else {
    // Add: the id comes from the counter in storage.js, never from the form
    recipeData.createdBy = session.id;
    const saved = insert(FORM_RECIPES_TABLE, recipeData);
    if (saved === null) {
      showMessage('Could not save the recipe.', 'error');
      return;
    }
    showMessage('Recipe added successfully.', 'success');
    resetForm();
  }
}

// After adding, the form goes back to its empty Add state
function resetForm() {
  recipeForm.reset();
  ingredientsContainer.textContent = '';
  createIngredientRow();
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = 'form-message ' + type;
  formMessage.hidden = false;
}