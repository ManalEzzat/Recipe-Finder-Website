
function isFavorite(userId, recipeId) {
    return find('favorites', function (favorite) {
        return Number(favorite.userId) === Number(userId) &&
            Number(favorite.recipeId) === Number(recipeId);
    }).length > 0;
}

function addFavorite(userId, recipeId) {
    if (isFavorite(userId, recipeId)) {
        return false;
    }

    return insert('favorites', {
        userId: Number(userId),
        recipeId: Number(recipeId)
    });
}

function removeFavorite(userId, recipeId) {
    const removedCount = removeWhere('favorites', function (favorite) {
        return Number(favorite.userId) === Number(userId) &&
            Number(favorite.recipeId) === Number(recipeId);
    });

    return removedCount > 0;
}
