import * as api from "./serverApi.js";
import { state } from "./appState.js";
import { snapshotRevision, applyRevision, syncHistoryVisibility } from "./revisionUpdateHelpers.js";

const byId = (a, b) => a.id - b.id;

const listAvailable = (avail) => [
  ...(avail?.myRecipes ?? []),
  ...(avail?.otherPublicRecipes ?? []),
];

// Replaces the two duplicated fillRecipe closures.
async function fetchFullRecipe(id) {
  const [recipe, availRevisions] = await Promise.all([
    api.getRecipe(id),
    api.getRecipeRevisions(id),
  ]);
  return { ...recipe, availRevisions, history: new Map() };
}

/** First run: nothing saved locally. */
export async function loadFromServer() {
  const avail = await api.getAvailableRecipes();
  state.serverAvailRecipes = avail;
  const recipes = await Promise.all(listAvailable(avail).map((r) => fetchFullRecipe(r.id)));
  return recipes.sort(byId);
}

async function updateToLatest(recipe) {
  // Fetch first and mutate second, so a failed fetch leaves the recipe untouched.
  const [latest, availRevisions] = await Promise.all([
    api.getRecipe(recipe.id),
    api.getRecipeRevisions(recipe.id),
  ]);
  recipe.history.set(recipe.revision, snapshotRevision(recipe));
  applyRevision(recipe, latest);
  recipe.availRevisions = availRevisions;
  syncHistoryVisibility;
}

/** Later runs: add new recipes, pull newer revisions. Returns { recipes, changed }. */
export async function syncRecipes(saved) {
  const avail = await api.getAvailableRecipes();
  state.serverAvailRecipes = avail;
  const available = listAvailable(avail);
  const savedById = new Map(saved.map((r) => [r.id, r]));

  const missing = available.filter((r) => !savedById.has(r.id));
  const stale = available.filter(
    (r) => savedById.has(r.id) && r.latestRevision > savedById.get(r.id).revision
  );

  const [added] = await Promise.all([
    Promise.all(missing.map((r) => fetchFullRecipe(r.id))),
    Promise.all(stale.map((r) => updateToLatest(savedById.get(r.id)))),
  ]);

  return {
    recipes: [...saved, ...added].sort(byId),
    changed: added.length > 0 || stale.length > 0,
  };
}

/** Backfill older public revisions. Returns true if anything was added. */
export async function backfillHistory(recipe) {
  const wanted = (recipe.availRevisions.pub ?? []).filter(
    (id) => id !== recipe.revision && !recipe.history.has(id)
  );
  const results = await Promise.allSettled(
    wanted.map((id) => api.getRecipe(recipe.id, id))
  );

  let added = false;
  results.forEach((res, i) => {
    if (res.status === "fulfilled") {
      recipe.history.set(wanted[i], res.value);
      added = true;
    }
  });

  const expired = results.find(
    (res) => res.status === "rejected" && res.reason instanceof api.AuthExpiredError
  );
  if (expired) {
    throw expired.reason;
  }
  return added;
}
