import { els, showSection, showStatus, createTextElement } from "./dom.js";
import { state } from "../state.js";
import { IS_ONLINE_MODE } from "../config.js";
import { getIngredientString } from "../recipes.js";
import { backfillHistory } from "../sync.js";
import { persistIfSaved } from "../store.js";

let selectedRecipeId = null;

function findRecipe(id) {
  return state.recipes.find((r) => r.id === id);
}

function canView(recipe) {
  return recipe.visibility === "public" || recipe.authorId === state.currentAuthor;
}

export function openRecipeDetails(recipeId) {
  const recipe = findRecipe(recipeId);

  if (!recipe || !canView(recipe)) {
    showStatus("This recipe is not available.");
    return;
  }

  selectedRecipeId = recipeId;
  showStatus("");
  showSection(els.detailsSection, recipe.title);

  els.detailsSummary.textContent =
    recipe.servings + " servings | " + recipe.visibility + " | Revision " + recipe.revision;
  els.detailsIngredients.textContent = getIngredientString(recipe.ingredients);
  els.detailsInstructions.textContent = recipe.instructions;
  els.editButton.hidden = recipe.authorId !== state.currentAuthor;

  // Reset the yield buttons to "1x" whenever a recipe is opened.
  document.querySelectorAll("#servingControls button").forEach((btn) => {
    btn.classList.toggle("secondary-button", btn.dataset.multiplier !== "1");
  });

  displayRevisionHistory(recipe);   // handles its own errors
}

export function setServing(button) {
  const recipe = findRecipe(selectedRecipeId);
  if (!recipe) return;

  const multiplier = Number(button.dataset.multiplier);

  els.detailsSummary.textContent =
    recipe.servings * multiplier + " servings | " + recipe.visibility +
    " | Revision " + recipe.revision;

  els.detailsIngredients.textContent = getIngredientString(
    recipe.ingredients.map((i) => ({ ...i, count: i.count * multiplier }))
  );

  document.querySelectorAll("#servingControls button").forEach((btn) => {
    btn.classList.toggle("secondary-button", btn !== button);
  });
}

async function displayRevisionHistory(recipe) {
  els.history.replaceChildren();
  els.historySection.hidden = true;

  if (IS_ONLINE_MODE) {
    try {
      if (await backfillHistory(recipe)) persistIfSaved();
    } catch (error) {
      showStatus("Older revisions could not be loaded.");
    }
  }
  if (selectedRecipeId !== recipe.id) return;   // user navigated away while waiting

  const publicRevisions = [...recipe.history.values()]
    .filter((r) => r && r.visibility !== "private");
  els.historySection.hidden = publicRevisions.length === 0;

  publicRevisions.forEach((revision) => {
    const details = document.createElement("details");

    details.append(
      createTextElement("summary", "Revision " + revision.revision + ": " + revision.title),
      createTextElement("p", "Servings: " + revision.servings),
      createTextElement("h3", "Ingredients"),
      createTextElement("p", getIngredientString(revision.ingredients), "multiline-text"),
      createTextElement("h3", "Instructions"),
      createTextElement("p", revision.instructions, "multiline-text")
    );

    els.history.appendChild(details);
  });
}

export const getSelectedRecipeId = () => selectedRecipeId;