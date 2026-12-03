import { IS_ONLINE_MODE } from "./config.js";
import { state } from "./state.js";
import { checkAuthData } from "./auth.js";
import { loadRecipes } from "./store.js";
import { makeSampleRecipes } from "./sampleData.js";
import { els, showStatus } from "./ui/dom.js";
import * as list from "./ui/list.js";
import * as form from "./ui/form.js";
import * as details from "./ui/details.js";

// Navigation lives here, so UI modules don't import each other.
list.initList({ onView: details.openRecipeDetails, onEdit: form.openRecipeForm });
form.initForm({
  onFinished(message) {
    list.openRecipeList(true);
    showStatus(message);
  },
});

const on = (id, handler) => document.getElementById(id).addEventListener("click", handler);

on("searchPageButton", () => list.openRecipeList(false));
on("myRecipesButton", () => list.openRecipeList(true));
on("addRecipeButton", () => form.openRecipeForm());
on("addIngredientButton", form.addIngredient);
on("cancelButton", form.cancelRecipeForm);
on("backButton", () => list.openRecipeList(list.isShowingMine()));
on("showAllButton", () => { list.resetRecipeFilters(); list.openRecipeList(list.isShowingMine()); });
on("resetFiltersButton", () => { list.resetRecipeFilters(); list.refreshRecipeFilters(); });
on("clearAdvancedSearchButton", () => {
  list.openRecipeList(list.isShowingMine());
  els.advButton.focus();
});
els.editButton.addEventListener("click", () => form.openRecipeForm(details.getSelectedRecipeId()));

[els.sort, els.visibilityFilter, els.servingsFilter]
  .forEach((c) => c.addEventListener("change", list.refreshRecipeFilters));

document.querySelectorAll("#servingControls button").forEach((b) =>
  b.addEventListener("click", () => details.setServing(b)));

els.advButton.addEventListener("click", () => {
  const opening = els.advPanel.hidden;
  els.advPanel.hidden = !opening;
  els.advButton.setAttribute("aria-expanded", String(opening));
  if (opening) els.advIngredients.focus();
});
els.advForm.addEventListener("submit", list.searchByIngredients);
els.searchForm.addEventListener("submit", list.searchRecipes);
els.form.addEventListener("submit", form.submitRecipeForm);

// Clears private recipes on logout
document.querySelector('a[href="logout"]')?.addEventListener("click", () => {
  localStorage.clear();
});

async function initializeProgram() {
  list.displayRecipes(); // shows "Loading recipes…" immediately
  if ((await checkAuthData()) === false) return;

  try {
    state.recipes = await loadRecipes();
  } catch (error) {
    console.error(error);
    showStatus("Saved recipes could not be loaded. Sample recipes are shown.");
    state.recipes = makeSampleRecipes(state.currentAuthor);
  }
  list.displayRecipes();
  if (els.statusMessage.textContent === "" ) showStatus(els.recipeCount.textContent);
}

initializeProgram();