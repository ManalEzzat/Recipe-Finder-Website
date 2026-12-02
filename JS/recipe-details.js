/* recipe-details.js - Recipe Details page (user only).
   Uses the shared helpers: getById, find, insert, remove (storage.js)
   and getSession, requireRole (auth.js). */

// Table names: must match the keys used in storage.js (ask the teammate who wrote it).
const RECIPES_TABLE = 'recipes';
const FAVORITES_TABLE = 'favorites';

document.addEventListener('DOMContentLoaded', init);

function init() {
  // 1) Page guard first. Content stays hidden until it passes.
  //    Assumption: requireRole redirects a guest to login / a wrong role away,
  //    and returns true only when the current session has the role.
  if (!requireRole('user')) return;

  const session = getSession();
  const userId = session.id !== undefined ? session.id : session.userId;

  document.getElementById('content').hidden = false;

  // 2) Read the id from the query string (recipe-details.html?id=4)
  const rawId = new URLSearchParams(window.location.search).get('id');
  const id = /^\d+$/.test(rawId || '') ? Number(rawId) : null;
  const recipe = id === null ? null : getById(RECIPES_TABLE, id);

  if (!recipe) {
    document.getElementById('not-found').hidden = false;
    document.title = 'Recipe not found | Recipe Finder';
    return;
  }

  renderRecipe(recipe);
  setupFavorite(recipe, userId);
  document.getElementById('recipe-view').hidden = false;
}

/* ---------- Rendering (textContent only, never innerHTML) ---------- */

function renderRecipe(recipe) {
  document.title = recipe.name + ' | Recipe Finder';
  document.getElementById('crumb-name').textContent = recipe.name;
  document.getElementById('recipe-name').textContent = recipe.name;

  const badge = document.getElementById('recipe-course');
  badge.textContent = recipe.course;
  if (recipe.course === 'Main Course') badge.classList.add('badge-main');
  if (recipe.course === 'Dessert') badge.classList.add('badge-dessert');
  document.getElementById('recipe-photo').src = imageForCourse(recipe.course);

  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  document.getElementById('recipe-meta').textContent =
    ingredients.length + (ingredients.length === 1 ? ' ingredient' : ' ingredients');

  // Ingredients: one <li> per {name, quantity}
  const ingList = document.getElementById('ingredient-list');
  ingList.textContent = '';
  ingredients.forEach(function (item) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    const qty = document.createElement('span');
    name.textContent = item.name;
    qty.textContent = item.quantity;
    li.append(name, qty);
    ingList.appendChild(li);
  });

  // Instructions: the admin types one step per line, each line becomes a numbered step
  const stepsList = document.getElementById('steps-list');
  stepsList.textContent = '';
  String(recipe.description || '')
    .split(/\r?\n/)
    .map(function (line) { return line.trim(); })
    .filter(function (line) { return line !== ''; })
    .forEach(function (line) {
      const li = document.createElement('li');
      li.textContent = line;
      stepsList.appendChild(li);
    });
}

/* ---------- Favorites ---------- */

function findFavorite(userId, recipeId) {
  // Read from storage every time so the state is never stale
  const matches = find(FAVORITES_TABLE, function (f) {
    return f.userId === userId && f.recipeId === recipeId;
  });
  return matches.length > 0 ? matches[0] : null;
}

function setupFavorite(recipe, userId) {
  const button = document.getElementById('fav-btn');
  const message = document.getElementById('fav-msg');

  function paintButton() {
    const saved = findFavorite(userId, recipe.id) !== null;
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? '\u2605 Remove from favorites' : '\u2661 Add to Favorites';
  }

  function showMessage(text, withLink) {
    message.textContent = text;
    if (withLink) {
      message.append(' ');
      const link = document.createElement('a');
      link.href = 'favorites.html';
      link.textContent = 'View My favorites';
      message.appendChild(link);
    }
    message.hidden = false;
  }

  button.addEventListener('click', function () {
    // Permissions are checked here, not only by hiding the button
    const current = getSession();
    if (!current || current.role !== 'user') return;

    const existing = findFavorite(userId, recipe.id);
    if (existing) {
      remove(FAVORITES_TABLE, existing.id);
      showMessage('Removed from your favorites.', false);
    } else {
      // A recipe can be in a user's favorites only once (checked above)
      insert(FAVORITES_TABLE, { userId: userId, recipeId: recipe.id });
      showMessage('Added to Favorites. ' + recipe.name + ' is saved.', true);
    }
    paintButton();
  });

  paintButton();
}
