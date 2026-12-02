/* recipes.js - Recipe browse and search page (user only).
   Uses: getAll, find (storage.js), guardPage (auth.js) and imageForCourse (recipe-images.js). */

// Table name WITHOUT the prefix: storage.js adds "recipeFinder_" by itself
const BROWSE_TABLE = 'recipes';

document.addEventListener('DOMContentLoaded', startPage);

/** MANAL edit start page to allow admin access main dashboard and read course category from URL and put in select edit happen in line 13,17,18,23,24,25 **/
function startPage() {

  // Allow both User and Admin to browse recipes
  const session = guardPage();
  if (!session) return;

  // Read the course from the URL
  const params = new URLSearchParams(window.location.search);
  const selectedCourse = params.get('course');

  // Set the selected course in the dropdown
  const courseSelect = document.getElementById('recipe-course');

  if (selectedCourse) {
    courseSelect.value = selectedCourse;
  }

  // Filter form
  const form = document.getElementById('filter-form');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    showRecipes();
  });

  // Clear filters buttons
  const clearButtons = document.querySelectorAll('.js-clear-filters');

  for (let i = 0; i < clearButtons.length; i++) {
    clearButtons[i].addEventListener('click', clearFilters);
  }

  // Display recipes according to URL or selected filters
  showRecipes();
}


/* ---------- Filtering ---------- */

// Returns true only if the recipe matches EVERY filter the user filled in.
// name and ingredient are already trimmed and in lower case.
function matchesFilters(recipe, name, ingredient, course) {
  // Recipe name: part of the word is enough ("chick" finds "Chicken soup")
  if (name !== '' && recipe.name.toLowerCase().indexOf(name) === -1) {
    return false;
  }

  // Course: must be the same course
  if (course !== '' && recipe.course !== course) {
    return false;
  }

  // Ingredient: check EVERY ingredient of the recipe, one match is enough
  if (ingredient !== '') {
    let found = false;
    for (let i = 0; i < recipe.ingredients.length; i++) {
      if (recipe.ingredients[i].name.toLowerCase().indexOf(ingredient) !== -1) {
        found = true;
        break; // one match is enough, no need to check the rest
      }
    }
    if (!found) return false;
  }

  return true;
}

function showRecipes() {
  // trim() so a value of only spaces counts as empty
  const name = document.getElementById('recipe-name').value.trim().toLowerCase();
  const ingredient = document.getElementById('recipe-ingredient').value.trim().toLowerCase();
  const course = document.getElementById('recipe-course').value;

  const allRecipes = getAll(BROWSE_TABLE);
  const results = find(BROWSE_TABLE, function (recipe) {
    return matchesFilters(recipe, name, ingredient, course);
  });

  showCount(results.length);
  showCards(results);
  showEmptyState(results.length, allRecipes.length);
}

function clearFilters() {
  document.getElementById('recipe-name').value = '';
  document.getElementById('recipe-ingredient').value = '';
  document.getElementById('recipe-course').value = '';
  showRecipes();
}

/* ---------- Showing the results (textContent only, never innerHTML) ---------- */

function showCount(found) {
  const counter = document.getElementById('result-count');
  if (found === 1) {
    counter.textContent = 'Found 1 recipe';
  } else {
    counter.textContent = 'Found ' + found + ' recipes';
  }
}

function showCards(recipes) {
  const list = document.getElementById('recipe-list');
  list.textContent = ''; // remove the old cards first

  for (let i = 0; i < recipes.length; i++) {
    list.appendChild(createCard(recipes[i]));
  }
}

function createCard(recipe) {
  const card = document.createElement('article');
  card.className = 'card';

  // Image of the recipe's course (the same image for every recipe of that course)
  const media = document.createElement('div');
  media.className = 'card-media';
  const image = document.createElement('img');
  image.src = imageForCourse(recipe.course);
  image.alt = recipe.name;
  media.appendChild(image);

  const body = document.createElement('div');
  body.className = 'card-body';

  // Course badge
  const badge = document.createElement('span');
  badge.className = 'badge';
  if (recipe.course === 'Main Course') badge.classList.add('badge-main');
  if (recipe.course === 'Dessert') badge.classList.add('badge-dessert');
  badge.textContent = recipe.course;

  // Recipe name
  const title = document.createElement('h3');
  title.textContent = recipe.name;

  // Ingredient names separated by commas
  const names = [];
  for (let i = 0; i < recipe.ingredients.length; i++) {
    names.push(recipe.ingredients[i].name);
  }
  const meta = document.createElement('p');
  meta.className = 'card-meta';
  const label = document.createElement('strong');
  label.textContent = 'Ingredients: ';
  meta.appendChild(label);
  meta.appendChild(document.createTextNode(names.join(', ')));

  // Short part of the first line of the instructions
  const firstLine = recipe.description.split('\n')[0].trim();
  const summary = document.createElement('p');
  summary.className = 'muted';
  if (firstLine.length > 100) {
    summary.textContent = firstLine.substring(0, 100) + '...';
  } else {
    summary.textContent = firstLine;
  }

  // Link to the details page: recipe-details.html?id=4
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const link = document.createElement('a');
  link.className = 'btn btn-outline btn-sm';
  link.href = 'recipe-details.html?id=' + recipe.id;
  link.textContent = 'View details';
  actions.appendChild(link);

  body.appendChild(badge);
  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(summary);
  body.appendChild(actions);
  card.appendChild(media);
  card.appendChild(body);
  return card;
}

function showEmptyState(foundCount, totalCount) {
  const emptyState = document.getElementById('empty-state');
  const title = document.getElementById('empty-title');
  const message = document.getElementById('empty-message');

  if (foundCount > 0) {
    emptyState.hidden = true;
    return;
  }

  if (totalCount === 0) {
    // The catalogue itself is empty (new site, no recipes yet)
    title.textContent = 'No recipes yet';
    message.textContent = 'The catalogue is empty. Please check again later.';
  } else {
    // There are recipes, but none matches the filters (no-results message)
    title.textContent = 'No recipes match your search criteria';
    message.textContent = 'Try searching for a different ingredient, recipe name, or clear your filters.';
  }
  emptyState.hidden = false;
}
