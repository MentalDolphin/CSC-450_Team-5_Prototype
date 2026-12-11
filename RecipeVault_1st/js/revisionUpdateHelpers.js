/** Copies the fields of a recipe that make up one revision. */
export function snapshotRevision(recipe) {
  return {
    title: recipe.title,
    servings: recipe.servings,
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
    visibility: recipe.visibility,
    revision: recipe.revision,
  };
}

/** Overwrites a recipe's revision fields with the data from another revision. */
export function applyRevision(recipe, data) {
  recipe.title = data.title;
  recipe.servings = data.servings;
  recipe.visibility = data.visibility;
  recipe.ingredients = data.ingredients;
  recipe.instructions = data.instructions;
  recipe.revision = data.revision;
}

/**
 * Makes the visibility of cached history entries match the server's lists.
 * Making a revision public also makes earlier revisions public, so the
 * cached copies can go stale after an update.
 */
export function syncHistoryVisibility(recipe) {
  const { pub, priv } = recipe.availRevisions;
  recipe.history.forEach((revision, revisionId) => {
    if (pub && pub.includes(revisionId)) {
      revision.visibility = "public";
    }
    if (priv && priv.includes(revisionId)) {
      revision.visibility = "private";
    }
  });
}