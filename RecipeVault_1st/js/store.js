import { IS_ONLINE_MODE } from "./config.js";
import { state } from "./state.js";
import { loadLocal, saveLocal, hasLocalData } from "./storage.js";
import { loadFromServer, syncRecipes } from "./sync.js";
import { makeSampleRecipes } from "./sampleData.js";

export async function loadRecipes() {
  let local;
  try {
    local = loadLocal();
  } catch (error) {
    console.error("Cached recipes are invalid, ignoring them.", error);
    local = null;                 // corrupt cache: treat as empty
  }

  if (local === null) {
    return IS_ONLINE_MODE ? loadFromServer() : makeSampleRecipes(state.currentAuthor);
  }
  if (!IS_ONLINE_MODE) return local;

  try {
    const { recipes, changed } = await syncRecipes(local);
    if (changed) {
      try { saveLocal(recipes); } catch (e) { console.error(e); }
    }
    return recipes;
  } catch (error) {
    console.error("Sync failed, using cached recipes.", error);
    return local;
  }
}

/** Updates state, then tries to cache. Returns false if the cache write failed. */
export function commitRecipes(recipes) {
  state.recipes = recipes;
  try {
    saveLocal(recipes);
  } catch (error) {
    console.error(error);
    return false;     // caller can warn that this browser couldn't cache it
  }
  return true;
}

export function persistIfSaved() {
  if (hasLocalData()) saveLocal(state.recipes);
}