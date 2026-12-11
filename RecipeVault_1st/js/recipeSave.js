import * as api from "./serverApi.js";
import { IS_ONLINE_MODE } from "./config.js";
import { state } from "./appState.js";
import { copyData } from "./recipeStore.js";
import { snapshotRevision, applyRevision, syncHistoryVisibility } from "./revisionUpdateHelpers.js";

/** Returns the new recipe list. Never mutates state.recipes; throws on failure. */
export async function applyRecipeSave(formData, editingId) {
  const updated = copyData(state.recipes);

  if (editingId !== null) {
    const recipe = updated.find((r) => r.id === editingId);
    if (!recipe || recipe.authorId !== state.currentAuthor) {
      throw new Error("You can only edit your own recipes.");
    }
    const previous = snapshotRevision(recipe);

    if (IS_ONLINE_MODE) {
      const returned = await api.updateRecipe({ id: recipe.id, ...formData });
      const availRevisions = await api.getRecipeRevisions(recipe.id);
      recipe.history.set(previous.revision, previous);
      applyRevision(recipe, returned);
      recipe.availRevisions = availRevisions;
      syncHistoryVisibility(recipe);
    } else {
      recipe.history.set(previous.revision, previous);
      applyRevision(recipe, { ...formData, revision: recipe.revision + 1 });
      const key = recipe.visibility === "public" ? "pub" : "priv";
      (recipe.availRevisions[key] ??= []).push(recipe.revision); // ??= fixes null.push
    }
  } else {
    let created;
    if (IS_ONLINE_MODE) {
      created = await api.createRecipe(formData);
    } else {
      created = {
        id: Math.max(0, ...updated.map((r) => r.id)) + 1, // no random collisions
        authorId: state.currentAuthor,
        revision: 1,
        ...formData,
      };
    }
    created.availRevisions = {
      pub: created.visibility === "public" ? [created.revision] : null,
      priv: created.visibility === "private" ? [created.revision] : null,
    };
    created.history = new Map();
    updated.push(created);
  }
  return updated;
}
