
document.addEventListener('DOMContentLoaded', initFavorites);

function initFavorites() {
    const session = requireRole('user');
    if (!session) return;

    const userId = session.id;

    const favoritesGrid = document.getElementById('favorites-grid');
    const savedCount = document.getElementById('saved-count');
    const emptyState = document.getElementById('empty-state');

    function getUserFavorites() {
        const favorites = find('favorites', function (favorite) {
            return Number(favorite.userId) === Number(userId);
        });

        return favorites.map(function (favorite) {
            return getById('recipes', favorite.recipeId);
        }).filter(function (recipe) {
            return recipe !== null;
        });
    }

    function getRecipeImage(course) {
        if (course === 'Dessert') {
            return 'images/recipes/om-ali.jpg';
        }

        if (course === 'Appetizer') {
            return 'images/recipes/vine-leaves.jpg';
        }

        return 'images/recipes/shakshuka.jpg';
    }

    function createCard(recipe) {
        const card = document.createElement('article');
        card.className = 'card favorite-card';

        const media = document.createElement('div');
        media.className = 'card-media';

        const image = document.createElement('img');
        image.src = getRecipeImage(recipe.course);
        image.alt = recipe.name;

        media.appendChild(image);

        const body = document.createElement('div');
        body.className = 'card-body';

        const badge = document.createElement('span');
        badge.className = 'badge';

        if (recipe.course === 'Main Course') {
            badge.classList.add('badge-main');
        } else if (recipe.course === 'Dessert') {
            badge.classList.add('badge-dessert');
        }

        badge.textContent = recipe.course;

        const title = document.createElement('h3');
        title.textContent = recipe.name;

        const meta = document.createElement('p');
        meta.className = 'card-meta';

        const label = document.createElement('strong');
        label.textContent = 'Ingredients: ';

        const ingredientNames = (recipe.ingredients || []).map(function (item) {
            return item.name;
        });

        meta.appendChild(label);
        meta.appendChild(document.createTextNode(ingredientNames.join(', ')));

        const description = document.createElement('p');
        description.className = 'muted';

        const firstLine = String(recipe.description || '').split('\n')[0].trim();
        description.textContent = firstLine.length > 100
            ? firstLine.substring(0, 100) + '...'
            : firstLine;

        const actions = document.createElement('div');
        actions.className = 'card-actions';

        const detailsLink = document.createElement('a');
        detailsLink.className = 'btn btn-outline btn-sm';
        detailsLink.href = 'recipe-details.html?id=' + recipe.id;
        detailsLink.textContent = 'View details';

        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn btn-outline btn-sm remove-btn';
        removeBtn.type = 'button';
        removeBtn.textContent = 'Remove ❤️';

        removeBtn.addEventListener('click', function () {
            removeFavorite(userId, recipe.id);
            renderFavorites();
        });

        actions.appendChild(detailsLink);
        actions.appendChild(removeBtn);

        body.appendChild(badge);
        body.appendChild(title);
        body.appendChild(meta);
        body.appendChild(description);
        body.appendChild(actions);

        card.appendChild(media);
        card.appendChild(body);

        return card;
    }

    function renderFavorites() {
        const recipes = getUserFavorites();

        favoritesGrid.textContent = '';
        savedCount.textContent = recipes.length;

        if (recipes.length === 0) {
            favoritesGrid.hidden = true;
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;
        favoritesGrid.hidden = false;

        recipes.forEach(function (recipe) {
            favoritesGrid.appendChild(createCard(recipe));
        });
    }

    renderFavorites();
}
