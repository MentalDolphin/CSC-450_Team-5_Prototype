import { STORAGE_KEY, IS_ONLINE_MODE } from "./config.js";
import { state } from "./appState.js";
import { AuthExpiredError } from "./serverApi.js";
import { isValidStoredRecipe } from "./recipeValidation.js";
import { loadFromServer, syncRecipes } from "./serverSync.js";
import { makeSampleRecipes } from "./sampleRecipes.js";

/* ---------- Private: serialization ---------- */

// JSON can't represent a Map, so `history` is stored as a plain object.
function jsonRecipeReplacer(_key, value) {
  return value instanceof Map ? Object.fromEntries(value) : value;
}

function jsonRecipeReviver(key, value) {
  if (key === "history" && value && typeof value === "object") {
    return new Map(
      Object.entries(value).map(([id, revision]) => [Number(id), revision])
    );
  }
  return value;
}

/* ---------- Private: local cache ---------- */

/** Returns recipes, null if nothing is saved; throws if saved data is invalid. */
function loadLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return null;
  }
  const parsed = JSON.parse(raw, jsonRecipeReviver);
  if (!Array.isArray(parsed) || !parsed.every(isValidStoredRecipe)) {
    throw new Error("Invalid saved recipe data.");
  }
  return parsed;
}

/** Throws on failure (quota, blocked storage). */
function saveLocal(recipes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes, jsonRecipeReplacer));
}

function hasLocalData() {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

/* ---------- Public API ---------- */

/** Deep copy that preserves Maps, so edits can be made without touching live state. */
export function copyData(data) {
  return JSON.parse(JSON.stringify(data, jsonRecipeReplacer), jsonRecipeReviver);
}

/**
 * Loads from the cache, the server, or sample data, depending on mode.
 * Throws AuthExpiredError if the session has expired.
 */
export async function loadRecipes() {
  let local;
  try {
    local = loadLocal();
  } catch (error) {
    console.error("Cached recipes are invalid, ignoring them.", error);
    local = null;
  }

  if (local === null) {
    return IS_ONLINE_MODE ? loadFromServer() : makeSampleRecipes(state.currentAuthor);
  }
  if (!IS_ONLINE_MODE) {
    return local;
  }

  try {
    const { recipes, changed } = await syncRecipes(local);
    if (changed) {
      try {
        saveLocal(recipes);
      } catch (error) {
        console.error(error);
      }
    }
    return recipes;
  } catch (error) {
    if (error instanceof AuthExpiredError) {
      throw error;
    }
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
    return false;
  }
  return true;
}

/** Re-caches the current state, but only if a cache already exists. */
export function persistIfSaved() {
  if (hasLocalData()) {
    saveLocal(state.recipes);
  }
}