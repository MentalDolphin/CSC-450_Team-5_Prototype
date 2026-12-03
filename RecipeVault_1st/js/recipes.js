import { unitMapToDisplay } from "./units.js";

export function snapshotRevision(r) {
  return {
    title: r.title, servings: r.servings, ingredients: r.ingredients,
    instructions: r.instructions, visibility: r.visibility, revision: r.revision,
  };
}

export function applyRevision(recipe, data) {
  recipe.title = data.title;
  recipe.servings = data.servings;
  recipe.visibility = data.visibility;
  recipe.ingredients = data.ingredients;
  recipe.instructions = data.instructions;
  recipe.revision = data.revision;
}

const format = (n) => Math.round(n * 100) / 100;

export function getIngredientString(ingredients) {
  return ingredients.map((i) => {
    const unit = i.unit ? (unitMapToDisplay.get(i.unit) ?? i.unit) + " " : "";
    return format(i.count) + " " + unit + i.name;
  }).join("\n");
}

export const byId = (a, b) => a.id - b.id;