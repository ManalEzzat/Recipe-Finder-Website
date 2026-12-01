/* js/recipe-form.js  -  Person 6 (Admin)
   Add mode:  recipe-form.html
   Edit mode: recipe-form.html?id=<recipeId>
*/
(function () {
  'use strict';

  /* ================================================================
     ADAPTER  -  the ONLY place that touches Person 1's modules.
     Change these 4 functions to match the real storage.js / auth.js.
     ================================================================ */
  function getRecipes() {
    if (window.Storage && typeof Storage.getRecipes === 'function') return Storage.getRecipes();
    try { return JSON.parse(localStorage.getItem('recipes')) || []; } catch (e) { return []; }
  }
  function saveRecipes(list) {
    if (window.Storage && typeof Storage.saveRecipes === 'function') return Storage.saveRecipes(list);
    localStorage.setItem('recipes', JSON.stringify(list));
  }
  function getCurrentUser() {
    if (window.Auth && typeof Auth.getCurrentUser === 'function') return Auth.getCurrentUser();
    try { return JSON.parse(localStorage.getItem('currentUser')); } catch (e) { return null; }
  }
  function guardAdmin() {
    if (window.Auth && typeof Auth.requireRole === 'function') return Auth.requireRole('admin');
    var u = getCurrentUser();
    if (!u || u.role !== 'admin') { window.location.href = 'login.html'; return false; }
    return true;
  }
  /* ================================================================ */

  if (!guardAdmin()) return;

  var NAME_MIN = 2, NAME_MAX = 40, DESC_MIN = 20, MAX_IMG = 300 * 1024;

  var form = document.getElementById('recipeForm');
  var nameInput = document.getElementById('recipeName');
  var courseSelect = document.getElementById('courseSelect');
  var instructions = document.getElementById('instructions');
  var imageInput = document.getElementById('recipeImage');
  var container = document.getElementById('ingredientsContainer');
  var addBtn = document.getElementById('addIngredientBtn');
  var formTitle = document.getElementById('formTitle');
  var formMessage = document.getElementById('formMessage');
  var nameError = document.getElementById('recipeNameError');
  var ingError = document.getElementById('ingredientsError');

  var editId = new URLSearchParams(window.location.search).get('id');
  var editing = null;        // the recipe being edited (if any)
  var imageData = null;      // data URL of newly chosen image

  /* ---------- ingredient rows ---------- */
  function createRow(name, qty) {
    var row = document.createElement('div');
    row.className = 'ingredient-row';

    var n = document.createElement('input');
    n.type = 'text'; n.name = 'ingredientName[]'; n.className = 'ing-name';
    n.placeholder = 'Ingredient name (e.g., Rice)';
    n.required = true; n.minLength = NAME_MIN; n.maxLength = NAME_MAX;
    n.setAttribute('aria-label', 'Ingredient name');
    n.style.flex = '2'; n.value = name || '';

    var q = document.createElement('input');
    q.type = 'text'; q.name = 'ingredientQty[]'; q.className = 'ing-qty';
    q.placeholder = 'Quantity (e.g., 2 cups)';
    q.required = true;
    q.setAttribute('aria-label', 'Ingredient quantity');
    q.style.flex = '1'; q.value = qty || '';

    var rm = document.createElement('button');
    rm.type = 'button'; rm.className = 'btn-remove-ing'; rm.textContent = 'Remove';

    row.appendChild(n); row.appendChild(q); row.appendChild(rm);
    container.appendChild(row);
    updateRemoveButtons();
    return row;
  }

  function updateRemoveButtons() {
    var rows = container.querySelectorAll('.ingredient-row');
    rows.forEach(function (r) {
      var b = r.querySelector('.btn-remove-ing');
      b.hidden = rows.length === 1;   // the last remaining row can't be removed
    });
  }

  addBtn.addEventListener('click', function () {
    var row = createRow();
    row.querySelector('.ing-name').focus();
  });

  container.addEventListener('click', function (e) {
    if (!e.target.classList.contains('btn-remove-ing')) return;
    if (container.querySelectorAll('.ingredient-row').length <= 1) return;
    e.target.closest('.ingredient-row').remove();
    updateRemoveButtons();
    ingError.textContent = '';
  });

  /* ---------- helpers ---------- */
  function norm(s) { return String(s || '').trim().toLowerCase(); }

  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + (type || 'error');
    formMessage.hidden = false;
  }

  function nextId(list) {
    var max = 0;
    list.forEach(function (r) {
      var n = parseInt(String(r.id).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return 'r' + (max + 1);
  }

  /* ---------- validation ---------- */
  function validateName() {
    var value = nameInput.value.trim();
    var msg = '';
    if (value.length < NAME_MIN || value.length > NAME_MAX) {
      msg = 'Recipe name must be ' + NAME_MIN + '–' + NAME_MAX + ' characters.';
    } else {
      var dup = getRecipes().some(function (r) {
        return norm(r.name) === norm(value) && (!editing || r.id !== editing.id);
      });
      if (dup) msg = 'A recipe with this name already exists.';
    }
    nameInput.setCustomValidity(msg);
    nameError.textContent = msg;
    return !msg;
  }

  function validateIngredients() {
    var names = container.querySelectorAll('.ing-name');
    var seen = {}, ok = true;
    names.forEach(function (inp) {
      inp.setCustomValidity('');
      var k = norm(inp.value);
      if (!k) return;
      if (seen[k]) {
        inp.setCustomValidity('Duplicate ingredient in this recipe.');
        ok = false;
      }
      seen[k] = true;
    });
    ingError.textContent = ok ? '' : 'The same ingredient cannot be added twice in one recipe.';
    return ok;
  }

  function validateDescription() {
    var len = instructions.value.trim().length;
    instructions.setCustomValidity(len < DESC_MIN ? 'Instructions must be at least ' + DESC_MIN + ' characters.' : '');
    return len >= DESC_MIN;
  }

  nameInput.addEventListener('input', validateName);
  container.addEventListener('input', validateIngredients);
  instructions.addEventListener('input', validateDescription);

  /* ---------- image ---------- */
  imageInput.addEventListener('change', function () {
    imageData = null;
    var file = imageInput.files[0];
    if (!file) return;
    if (file.size > MAX_IMG) {
      imageInput.value = '';
      showMessage('Image is too large (max 300 KB).');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { imageData = reader.result; };
    reader.readAsDataURL(file);
  });

  /* ---------- edit mode ---------- */
  function loadEditMode() {
    var list = getRecipes();
    editing = list.filter(function (r) { return String(r.id) === String(editId); })[0];
    if (!editing) {
      document.getElementById('formCard').hidden = true;
      document.getElementById('notFound').hidden = false;
      return;
    }
    document.title = 'Recipe Management - Edit Recipe';
    formTitle.textContent = 'Edit Recipe';
    nameInput.value = editing.name;
    courseSelect.value = editing.course;
    instructions.value = editing.description || editing.instructions || '';
    (editing.ingredients && editing.ingredients.length ? editing.ingredients : [{}])
      .forEach(function (i) { createRow(i.name, i.quantity); });
  }

  if (editId) loadEditMode(); else createRow();   // Add mode: one empty row

  /* ---------- submit ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formMessage.hidden = true;

    // trim all text fields before validating / saving
    nameInput.value = nameInput.value.trim();
    instructions.value = instructions.value.trim();
    container.querySelectorAll('input').forEach(function (i) { i.value = i.value.trim(); });

    var okName = validateName();
    var okIng = validateIngredients();
    var okDesc = validateDescription();

    if (!form.checkValidity() || !okName || !okIng || !okDesc) {
      form.reportValidity();
      showMessage('Please fix the highlighted fields.');
      return;
    }

    var ingredients = [];
    container.querySelectorAll('.ingredient-row').forEach(function (row) {
      ingredients.push({
        name: row.querySelector('.ing-name').value,
        quantity: row.querySelector('.ing-qty').value
      });
    });

    var list = getRecipes();
    if (editing) {
      var idx = list.findIndex(function (r) { return r.id === editing.id; });
      if (idx === -1) { showMessage('Recipe no longer exists.'); return; }
      var old = list[idx];
      list[idx] = Object.assign({}, old, {          // createdBy & id stay untouched
        name: nameInput.value,
        course: courseSelect.value,
        ingredients: ingredients,
        description: instructions.value,
        image: imageData || old.image || ''
      });
    } else {
      var user = getCurrentUser();
      list.push({
        id: nextId(list),
        name: nameInput.value,
        course: courseSelect.value,
        ingredients: ingredients,
        description: instructions.value,
        image: imageData || '',
        createdBy: user ? (user.username || user.id) : ''
      });
    }

    try {
      saveRecipes(list);
    } catch (err) {
      showMessage('Could not save (storage full?). Try a smaller image.');
      return;
    }
    window.location.href = 'admin-dashboard.html';
  });
})();