/* recipe-form.js - Add / Edit recipe page (admin only).
   Ingredient rows come from the Django inline formset.
   - Add: copy the formset's empty_form (the <template>) and raise TOTAL_FORMS.
   - Remove: tick the row's DELETE checkbox and hide the row.
   Client-side checks only help the user; the real validation is on the server. */
(function () {
  'use strict';

  const container = document.getElementById('ingredient-rows');
  const addButton = document.getElementById('add-ingredient');
  const template = document.getElementById('empty-ingredient-template');
  const recipeForm = document.querySelector('.admin-form');
  if (!container || !addButton || !template || !recipeForm) return;

  const prefix = container.dataset.prefix;
  const totalInput = document.getElementById('id_' + prefix + '-TOTAL_FORMS');

  /* ---------- helpers ---------- */

  function visibleRows() {
    return Array.from(container.querySelectorAll('.ingredient-row')).filter(
      function (row) { return !row.classList.contains('is-removed'); }
    );
  }

  // The last remaining row cannot be removed (a recipe needs one ingredient)
  function updateRemoveButtons() {
    const rows = visibleRows();
    rows.forEach(function (row) {
      const button = row.querySelector('.btn-remove-ing');
      if (button) button.hidden = (rows.length === 1);
    });
  }

  /* ---------- add / remove rows ---------- */

  function addIngredient() {
    const index = parseInt(totalInput.value, 10);
    const holder = document.createElement('div');
    holder.innerHTML = template.innerHTML.replace(/__prefix__/g, index);
    const row = holder.querySelector('.ingredient-row');
    if (!row) return;

    container.appendChild(row);
    totalInput.value = index + 1;
    updateRemoveButtons();

    const firstField = row.querySelector('input[type="text"]');
    if (firstField) firstField.focus();
  }

  function markRemoved(row) {
    row.classList.add('is-removed');
    row.style.display = 'none';
    // A removed row must not block the browser's validation
    row.querySelectorAll('input[name$="-name"], input[name$="-quantity"]').forEach(
      function (field) {
        field.setCustomValidity('');
        field.readOnly = true; // still submitted, skipped by browser validation
      }
    );
  }

  function removeIngredient(event) {
    const button = event.target.closest('.btn-remove-ing');
    if (!button) return;
    if (visibleRows().length <= 1) return;

    const row = button.closest('.ingredient-row');
    const flag = row.querySelector('input[type="checkbox"][name$="-DELETE"]');
    if (flag) flag.checked = true;

    markRemoved(row);
    updateRemoveButtons();
    checkIngredientRows(); // removing a duplicate may clear its error
  }

  /* ---------- checks (what HTML5 attributes cannot do) ---------- */

  function checkNotOnlySpaces(field) {
    if (field.value.length > 0 && field.value.trim() === '') {
      field.setCustomValidity('This field cannot contain only spaces.');
      return false;
    }
    field.setCustomValidity('');
    return true;
  }

  // No text of only spaces, and the same ingredient cannot appear twice
  function checkIngredientRows() {
    const seen = new Set();
    let allGood = true;

    visibleRows().forEach(function (row) {
      const nameField = row.querySelector('input[name$="-name"]');
      const quantityField = row.querySelector('input[name$="-quantity"]');

      if (quantityField && !checkNotOnlySpaces(quantityField)) allGood = false;
      if (!nameField) return;
      if (!checkNotOnlySpaces(nameField)) { allGood = false; return; }

      const key = nameField.value.trim().toLowerCase();
      if (key === '') return;
      if (seen.has(key)) {
        nameField.setCustomValidity('This ingredient is already in the recipe.');
        allGood = false;
      } else {
        seen.add(key);
      }
    });

    return allGood;
  }

  function handleSubmit(event) {
    let textOk = true;
    recipeForm.querySelectorAll(
      'textarea[name="description"], textarea[name="instructions"]'
    ).forEach(function (field) {
      if (!checkNotOnlySpaces(field)) textOk = false;
    });

    if (!textOk || !checkIngredientRows() || !recipeForm.checkValidity()) {
      event.preventDefault();
      recipeForm.reportValidity();
    }
  }

  /* ---------- recipe name must be unique (asks the server) ---------- */

  const nameInput = recipeForm.querySelector('input[name="name"]');
  let nameTimer = null;

  function checkRecipeName() {
    clearTimeout(nameTimer);
    nameInput.setCustomValidity('');
    if (!checkNotOnlySpaces(nameInput)) return;
    const value = nameInput.value.trim();
    if (value.length < 3) return;

    nameTimer = setTimeout(function () {
      const params = new URLSearchParams({ name: value, exclude: recipeForm.dataset.recipeId });
      fetch(recipeForm.dataset.checkNameUrl + '?' + params)
        .then(function (response) { return response.ok ? response.json() : null; })
        .then(function (data) {
          if (!data || nameInput.value.trim() !== value) return;
          nameInput.setCustomValidity(data.taken ? 'A recipe with this name already exists.' : '');
        })
        .catch(function () { /* the server checks again on submit */ });
    }, 300);
  }

  nameInput.addEventListener('input', checkRecipeName);
  nameInput.addEventListener('change', checkRecipeName);

  /* ---------- start ---------- */

  // After a server error, rows that were removed before submit stay hidden
  container.querySelectorAll('.ingredient-row').forEach(function (row) {
    const flag = row.querySelector('input[type="checkbox"][name$="-DELETE"]');
    if (flag && flag.checked) markRemoved(row);
  });
  updateRemoveButtons();

  addButton.addEventListener('click', addIngredient);
  container.addEventListener('click', removeIngredient);
  container.addEventListener('input', checkIngredientRows);
  recipeForm.addEventListener('submit', handleSubmit);
})();