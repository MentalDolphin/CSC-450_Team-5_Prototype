import { state } from "./appState.js";
import { checkAuthData, AuthExpiredError } from "./serverApi.js";
import { loadRecipes } from "./recipeStore.js";
import { makeSampleRecipes } from "./sampleRecipes.js";
import { els, showStatus, showSessionExpired } from "./ui/pageElements.js";
import * as list from "./ui/recipeList.js";
import * as form from "./ui/recipeForm.js";
import * as details from "./ui/recipeDetails.js";

// Navigation lives here, so UI modules don't import each other.
list.initList({
  onView: details.openRecipeDetails,
  onEdit: form.openRecipeForm,
});

form.initForm({
  onFinished(message) {
    list.openRecipeList(true);
    showStatus(message);
  },
});

function onClick(id, handler) {
  document.getElementById(id).addEventListener("click", handler);
}

onClick("searchPageButton", () => list.openRecipeList(false));
onClick("myRecipesButton", () => list.openRecipeList(true));
onClick("addRecipeButton", () => form.openRecipeForm());
onClick("addIngredientButton", form.addIngredient);
onClick("cancelButton", form.cancelRecipeForm);
onClick("backButton", () => list.openRecipeList(list.isShowingMine()));

onClick("showAllButton", () => {
  list.resetRecipeFilters();
  list.openRecipeList(list.isShowingMine());
});

onClick("resetFiltersButton", () => {
  list.resetRecipeFilters();
  list.refreshRecipeFilters();
});

onClick("clearAdvancedSearchButton", () => {
  list.openRecipeList(list.isShowingMine());
  els.advButton.focus();
});

els.editButton.addEventListener("click", () => {
  form.openRecipeForm(details.getSelectedRecipeId());
});

[els.sort, els.visibilityFilter, els.servingsFilter].forEach((control) => {
  control.addEventListener("change", list.refreshRecipeFilters);
});

document.querySelectorAll("#servingControls button").forEach((button) => {
  button.addEventListener("click", () => details.setServing(button));
});

els.advButton.addEventListener("click", () => {
  const opening = els.advPanel.hidden;
  els.advPanel.hidden = !opening;
  els.advButton.setAttribute("aria-expanded", String(opening));
  if (opening) {
    els.advIngredients.focus();
  }
});

els.advForm.addEventListener("submit", list.searchByIngredients);
els.searchForm.addEventListener("submit", list.searchRecipes);
els.form.addEventListener("submit", form.submitRecipeForm);

// Clears cached (possibly private) recipes on logout.
document.querySelector('a[href="logout"]')?.addEventListener("click", () => {
  localStorage.clear();
});

async function initializeProgram() {
  list.displayRecipes();   // shows "Loading recipes…" immediately

  try {
    await checkAuthData();
    state.recipes = await loadRecipes();
  } catch (error) {
    if (error instanceof AuthExpiredError) {
      els.recipeCount.textContent = "";
      showSessionExpired();
      return;
    }
    console.error(error);
    showStatus("Saved recipes could not be loaded. Sample recipes are shown.");
    state.recipes = makeSampleRecipes(state.currentAuthor);
  }

  list.displayRecipes();
  if (els.statusMessage.textContent === "") {
    showStatus(els.recipeCount.textContent);
  }
}

initializeProgram();
