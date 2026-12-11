import { els, showSection, showStatus, createTextElement } from "./pageElements.js";
import { state } from "../appState.js";
import { filterRecipes, sortRecipes, parseIngredientSearch } from "../recipeSearch.js";

const view = { onlyMine: false, query: "", ingredientTerms: [] };
let handlers = { onView() {}, onEdit() {} };

export const initList = (h) => { handlers = h; };
export const isShowingMine = () => view.onlyMine;

export function displayRecipes(query = "", ingredientTerms = []) {
  view.query = query;
  view.ingredientTerms = [...ingredientTerms];

  if (!Array.isArray(state.recipes)) {
    els.recipeCount.textContent = "Loading recipes…";
    return;
  }
  els.recipeCards.replaceChildren();

  const matches = sortRecipes(
    filterRecipes(state.recipes, {
      currentAuthor: state.currentAuthor,
      onlyMine: view.onlyMine,
      visibility: els.visibilityFilter.value,
      servings: els.servingsFilter.value,
      query, ingredientTerms,
    }),
    els.sort.value
  );

  if (ingredientTerms.length > 0) {
    els.resultsHeading.textContent = "Recipes containing all: " + ingredientTerms.join(", ");
  } else if (query !== "") {
    els.resultsHeading.textContent = 'Results for "' + query + '"';
  } else if (view.onlyMine) {
    els.resultsHeading.textContent = "Your Collection";
  } else {
    els.resultsHeading.textContent = "Available Recipes";
  }

  els.recipeCount.textContent =
    matches.length + (matches.length === 1 ? " recipe found." : " recipes found.");

  if (matches.length === 0) {
    els.recipeCards.appendChild(createTextElement(
      "p",
      "No matching recipes were found. Try changing your search or resetting the filters.",
      "empty-message"
    ));
    return;
  }
  
  matches.forEach((r) => els.recipeCards.appendChild(createRecipeCard(r)));
}

function createRecipeCard(recipe) {
  const card = document.createElement("article");
  card.className = "recipe-card";

  const title = createTextElement("h3", recipe.title);
  const visibility = createTextElement("p", "Visibility: " + recipe.visibility, "recipe-label");
  const information = createTextElement(
    "p",
    recipe.servings + " servings | Revision " + recipe.revision
  );

  const viewButton = createTextElement("button", "View " + recipe.title);
  viewButton.type = "button";
  viewButton.addEventListener("click", () => handlers.onView(recipe.id));

  card.append(title, visibility, information, viewButton);

  if (recipe.authorId === state.currentAuthor) {
    const editButton = createTextElement("button", "Edit " + recipe.title, "secondary-button");
    editButton.type = "button";
    editButton.addEventListener("click", () => handlers.onEdit(recipe.id));
    card.appendChild(editButton);
  }

  return card; 
}

export function openRecipeList(onlyMine = false) {
  view.onlyMine = onlyMine;
  resetAdvancedSearch();
  els.searchInput.value = "";
  els.searchError.textContent = "";
  els.searchInput.removeAttribute("aria-invalid");
  showStatus("");
  showSection(els.listSection, onlyMine ? "My Recipes" : "Search Recipes");
  displayRecipes();
}

export function resetAdvancedSearch() {
  els.advIngredients.value = "";
  els.advIngredients.removeAttribute("aria-invalid");
  els.advError.textContent = "";
  els.advPanel.hidden = true;
  els.advButton.setAttribute("aria-expanded", "false");
}

export function resetRecipeFilters() {
  els.sort.value = "default";
  els.visibilityFilter.value = "all";
  els.servingsFilter.value = "all";
}

export function searchRecipes(event) {
  event.preventDefault();
  const term = els.searchInput.value.trim();

  if (!term || els.searchInput.value.length > 120) {
    els.searchError.textContent = term
      ? "Enter no more than 120 characters."
      : "Please enter a recipe name or an ingredient.";
    els.searchInput.setAttribute("aria-invalid", "true");
    els.searchInput.focus();
    return;
  }

  els.searchError.textContent = "";
  els.searchInput.removeAttribute("aria-invalid");
  resetAdvancedSearch();
  displayRecipes(term);
  showStatus(els.recipeCount.textContent);
}

export function searchByIngredients(event) {
  event.preventDefault();
  let terms;
  try {
    terms = parseIngredientSearch(els.advIngredients.value);
  } catch (error) {
    els.advError.textContent = error.message;
    els.advIngredients.setAttribute("aria-invalid", "true");
    els.advIngredients.focus();
    return;
  }

  els.advError.textContent = "";
  els.advIngredients.removeAttribute("aria-invalid");
  els.searchInput.value = "";
  els.searchError.textContent = "";
  els.searchInput.removeAttribute("aria-invalid");
  displayRecipes("", terms);
  showStatus(els.recipeCount.textContent);
}

export function refreshRecipeFilters() {
  if (!Array.isArray(state.recipes)) return;
  displayRecipes(view.query, view.ingredientTerms);
  showStatus(els.recipeCount.textContent);
}