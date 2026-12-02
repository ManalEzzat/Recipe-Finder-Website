/* admin-dashboard.js - Admin recipe list (admin only).
   Uses: getAll, getById, remove, removeWhere (storage.js)
         and guardPage, getSession (auth.js).
   Load order in admin-dashboard.html: storage.js -> auth.js -> nav.js -> admin-dashboard.js */

// Table names WITHOUT the prefix: storage.js adds "recipeFinder_" by itself
const ADMIN_RECIPES_TABLE = 'recipes';
const ADMIN_FAVORITES_TABLE = 'favorites';

// The Add/Edit page. For Edit we add ?id=3 after the name.
// (If the team uses another file name, change it here only.)
const RECIPE_FORM_PAGE = 'recipe-form.html';

document.addEventListener('DOMContentLoaded', startPage);

function startPage() {
  // 1) Page guard first. A guest goes to login, a user goes to his own page.
  //    If it passes, it also shows the <main hidden> content.
  const session = guardPage('admin');
  if (!session) return;

  // 2) One click event on the table body handles all Edit and Delete buttons
  const tableBody = document.getElementById('recipes-table-body');
  tableBody.addEventListener('click', handleTableClick);

  // 3) First display
  showRecipes();
}

/* ---------- Showing the recipes (textContent only, never innerHTML) ---------- */

function showRecipes() {
  const recipes = getAll(ADMIN_RECIPES_TABLE); // the admin sees EVERY recipe
  const tableBody = document.getElementById('recipes-table-body');
  tableBody.textContent = ''; // remove the old rows first

  for (let i = 0; i < recipes.length; i++) {
    tableBody.appendChild(createRow(recipes[i]));
  }

  // Empty state: no recipes in the catalogue yet
  const isEmpty = recipes.length === 0;
  document.getElementById('empty-state').hidden = !isEmpty;
  document.querySelector('.table-container').hidden = isEmpty;

  updateSummary(recipes);
}

function createRow(recipe) {
  const row = document.createElement('tr');

  const idCell = document.createElement('td');
  idCell.textContent = recipe.id;

  const nameCell = document.createElement('td');
  nameCell.textContent = recipe.name;

  const courseCell = document.createElement('td');
  courseCell.appendChild(createCourseTag(recipe.course));

  // Edit and Delete buttons. data-id tells the click event which recipe it is.
  const actionsCell = document.createElement('td');
  const actions = document.createElement('div');
  actions.className = 'table-actions';

  const editButton = document.createElement('button');
  editButton.className = 'edit-btn';
  editButton.type = 'button';
  editButton.textContent = 'Edit';
  editButton.setAttribute('data-id', recipe.id);

  const deleteButton = document.createElement('button');
  deleteButton.className = 'delete-btn';
  deleteButton.type = 'button';
  deleteButton.textContent = 'Delete';
  deleteButton.setAttribute('data-id', recipe.id);

  actions.appendChild(editButton);
  actions.appendChild(deleteButton);
  actionsCell.appendChild(actions);

  row.appendChild(idCell);
  row.appendChild(nameCell);
  row.appendChild(courseCell);
  row.appendChild(actionsCell);
  return row;
}

function createCourseTag(course) {
  const tag = document.createElement('span');
  tag.className = 'course-tag';
  if (course === 'Appetizer') tag.classList.add('appetizer-tag');
  if (course === 'Main Course') tag.classList.add('main-tag');
  if (course === 'Dessert') tag.classList.add('dessert-tag');
  tag.textContent = course;
  return tag;
}

// The Overview cards: total recipes and how many in each course
function updateSummary(recipes) {
  let appetizers = 0;
  let mainCourses = 0;
  let desserts = 0;

  for (let i = 0; i < recipes.length; i++) {
    if (recipes[i].course === 'Appetizer') appetizers++;
    if (recipes[i].course === 'Main Course') mainCourses++;
    if (recipes[i].course === 'Dessert') desserts++;
  }

  document.getElementById('total-recipes').textContent = recipes.length;
  document.getElementById('appetizer-count').textContent = appetizers;
  document.getElementById('main-count').textContent = mainCourses;
  document.getElementById('dessert-count').textContent = desserts;
}

/* ---------- Edit and Delete ---------- */

function handleTableClick(event) {
  const button = event.target;
  const id = button.getAttribute('data-id');

  if (button.classList.contains('edit-btn')) {
    // Edit mode of the Add/Edit page: recipe-form.html?id=3
    window.location.href = RECIPE_FORM_PAGE + '?id=' + id;
  }

  if (button.classList.contains('delete-btn')) {
    deleteRecipe(id);
  }
}

function deleteRecipe(id) {
  // Permission check inside the function, not only by hiding the buttons
  const session = getSession();
  if (!session || session.role !== 'admin') return;

  const recipe = getById(ADMIN_RECIPES_TABLE, id);
  if (!recipe) return; // already deleted (for example in another tab)

  // Confirmation: names the recipe and warns about the favorites
  const confirmed = confirm(
    'Delete the recipe "' + recipe.name + '"?\n\n' +
    'It will be removed from the catalogue and from every user\'s favorites.\n' +
    'This data will be deleted permanently and this action cannot be undone.'
  );

  // Cancel: nothing is deleted
  if (!confirmed) return;

  // Delete the recipe, then delete it from every user's favorites
  remove(ADMIN_RECIPES_TABLE, recipe.id);
  removeWhere(ADMIN_FAVORITES_TABLE, function (favorite) {
    return Number(favorite.recipeId) === Number(recipe.id);
  });

  showRecipes(); // refresh the list
}