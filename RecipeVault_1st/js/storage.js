import { STORAGE_KEY } from "./config.js";
import { isValidStoredRecipe } from "./validation.js";

export function jsonRecipeReplacer(_k, v) {
  return v instanceof Map ? Object.fromEntries(v) : v;
}

export function jsonRecipeReviver(k, v) {
  if (k === "history" && v && typeof v === "object") {
    return new Map(Object.entries(v).map(([key, val]) => [Number(key), val]));
  }
  return v;
}

export function copyData(data) {
  return JSON.parse(JSON.stringify(data, jsonRecipeReplacer), jsonRecipeReviver);
}

/** Returns recipes, null if nothing saved; throws if saved data is invalid. */
export function loadLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return null;
  const parsed = JSON.parse(raw, jsonRecipeReviver);
  if (!Array.isArray(parsed) || !parsed.every(isValidStoredRecipe)) {
    throw new Error("Invalid saved recipe data.");
  }
  return parsed;
}

/** Throws on failure. The caller decides how to tell the user. */
export function saveLocal(recipes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes, jsonRecipeReplacer));
}

export const hasLocalData = () => localStorage.getItem(STORAGE_KEY) !== null;