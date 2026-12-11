import { els, showSection, showStatus, createTextElement, showSessionExpired } from "./pageElements.js";
import { state } from "../appState.js";
import { IS_ONLINE_MODE } from "../config.js";
import { AuthExpiredError } from "../serverApi.js";
import { unitMapToDisplay } from "../ingredientUnits.js";
import { backfillHistory } from "../serverSync.js";
import { persistIfSaved } from "../recipeStore.js";

let selectedRecipeId = null;

/* ---------- Private helpers ---------- */

// Rounds to two decimals so scaled amounts don't show float noise like 0.30000000000000004.
function formatAmount(n) {
  return Math.round(n * 100) / 100;
}

function getIngredientString(ingredients) {
  return ingredients
    .map((ingredient) => {
      const unit = ingredient.unit
        ? (unitMapToDisplay.get(ingredient.unit) ?? ingredient.unit) + " "
        : "";
      return formatAmount(ingredient.count) + " " + unit + ingredient.name;
    })
    .join("\n");
}

function findRecipe(id) {
  return state.recipes.find((recipe) => recipe.id === id);
}

function canView(recipe) {
  return recipe.visibility === "public" || recipe.authorId === state.currentAuthor;
}

/* ---------- Public API ---------- */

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
  document.querySelectorAll("#servingControls button").forEach((button) => {
    button.classList.toggle("secondary-button", button.dataset.multiplier !== "1");
  });

  // Deliberately not awaited, so the page doesn't wait on the history fetch.
  // displayRevisionHistory handles its own errors.
  void displayRevisionHistory(recipe);
}

export function setServing(button) {
  const recipe = findRecipe(selectedRecipeId);
  if (!recipe) {
    return;
  }

  const multiplier = Number(button.dataset.multiplier);

  els.detailsSummary.textContent =
    recipe.servings * multiplier + " servings | " + recipe.visibility +
    " | Revision " + recipe.revision;

  els.detailsIngredients.textContent = getIngredientString(
    recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      count: ingredient.count * multiplier,
    }))
  );

  document.querySelectorAll("#servingControls button").forEach((other) => {
    other.classList.toggle("secondary-button", other !== button);
  });
}

export function getSelectedRecipeId() {
  return selectedRecipeId;
}

/* ---------- Revision history ---------- */

async function displayRevisionHistory(recipe) {
  els.history.replaceChildren();
  els.historySection.hidden = true;

  if (IS_ONLINE_MODE) {
    try {
      if (await backfillHistory(recipe)) {
        persistIfSaved();
      }
    } catch (error) {
      if (error instanceof AuthExpiredError) {
        showSessionExpired();
      } else {
        showStatus("Older revisions could not be loaded.");
      }
    }
  }

  // The user may have navigated away while we waited.
  if (selectedRecipeId !== recipe.id) {
    return;
  }

  const publicRevisions = [...recipe.history.values()].filter(
    (revision) => revision && revision.visibility !== "private"
  );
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
