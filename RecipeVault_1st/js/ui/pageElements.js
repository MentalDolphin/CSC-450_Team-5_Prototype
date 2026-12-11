const $ = (id) => document.getElementById(id);

export const els = {
  pageHeading: $("pageHeading"), statusMessage: $("statusMessage"),
  listSection: $("recipeListSection"), formSection: $("recipeFormSection"),
  detailsSection: $("recipeDetailsSection"),
  searchForm: $("searchForm"), searchInput: $("searchInput"), searchError: $("searchError"),
  advButton: $("advancedSearchButton"), advPanel: $("advancedSearchPanel"),
  advForm: $("advancedSearchForm"), advIngredients: $("advancedIngredients"),
  advError: $("advancedSearchError"),
  resultsHeading: $("resultsHeading"), recipeCount: $("recipeCount"),
  recipeCards: $("recipeCards"), sort: $("recipeSort"),
  visibilityFilter: $("visibilityFilter"), servingsFilter: $("servingsFilter"),
  form: $("recipeForm"), formError: $("formError"),
  title: $("recipeTitle"), servings: $("recipeServings"), visibility: $("recipeVisibility"),
  ingredients: $("recipeIngredients"), instructions: $("recipeInstructions"),
  revisionMessage: $("revisionMessage"), saveButton: $("saveRecipeButton"),
  detailsSummary: $("recipeDetailsSummary"), detailsIngredients: $("recipeDetailsIngredients"),
  detailsInstructions: $("recipeDetailsInstructions"), editButton: $("editRecipeButton"),
  historySection: $("revisionHistorySection"), history: $("revisionHistory"),
  sessionNotice: $("sessionNotice"),
};

// Fails if an id in index.php is renamed
const missing = Object.entries(els).filter(([, el]) => el === null).map(([k]) => k);
if (missing.length) console.error("Missing elements in els:", missing);

export const showStatus = (msg) => { els.statusMessage.textContent = msg; };

export function showSection(section, heading) {
  els.listSection.hidden = els.formSection.hidden = els.detailsSection.hidden = true;
  section.hidden = false;
  els.pageHeading.textContent = heading;
  els.pageHeading.focus();
}

export function showSessionExpired() {
  els.sessionNotice.hidden = false;   // safe to call repeatedly
}

export function createTextElement(tag, text, className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) {
    el.className = className;
  }
  return el;
}
