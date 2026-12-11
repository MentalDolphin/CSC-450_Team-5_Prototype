import { els, showSection, showStatus, showSessionExpired } from "./pageElements.js";
import { state } from "../appState.js";
import { IS_ONLINE_MODE } from "../config.js";
import { AuthExpiredError } from "../serverApi.js";
import { unitMapToDisplay, unitDisplayList, unitMapToJson } from "../ingredientUnits.js";
import { validateRecipeFormData } from "../recipeValidation.js";
import { applyRecipeSave } from "../recipeSave.js";
import { commitRecipes } from "../recipeStore.js";

let editingId = null;
let ingredientCounter = 0;
let onFinished = () => {};

export function initForm({ onFinished: finishedCallback }) {
  onFinished = finishedCallback;
}

const fieldFor = {
  title: els.title,
  servings: els.servings,
  ingredients: els.ingredients,
  instructions: els.instructions,
};

/* ---------- Ingredient rows ---------- */

function addIngredientRow(ingredientId) {
  const row = document.createElement("div");
  row.className = "ingredient-row";

  const amount = document.createElement("input");
  amount.className = "ingredientAmount";
  amount.type = "number";
  amount.min = "1";
  amount.max = "1000";
  amount.step = "1";
  amount.value = "1";
  amount.required = true;
  amount.setAttribute("aria-label", "Amount");
  amount.setAttribute("aria-describedby", "formError");

  const select = document.createElement("select");
  select.className = "ingredientUnit";
  select.setAttribute("aria-label", "Unit");
  unitDisplayList.forEach((unit) => {
    const option = document.createElement("option");
    option.value = unit;
    option.textContent = unit;
    select.appendChild(option);
  });

  const name = document.createElement("input");
  name.className = "ingredientName";
  name.type = "text";
  name.maxLength = 60;
  name.required = true;
  name.setAttribute("aria-label", "Ingredient name");
  name.setAttribute("aria-describedby", "formError");

  row.append(amount, select, name);

  // The first row can't be removed.
  if (ingredientId > 0) {
    const removeButton = document.createElement("button");
    removeButton.className = "secondary-button";
    removeButton.type = "button";
    removeButton.textContent = "\u00D7";
    removeButton.setAttribute("aria-label", "Remove ingredient");
    removeButton.addEventListener("click", () => row.remove());
    row.appendChild(removeButton);
  }

  return row;
}

export function addIngredient() {
  els.ingredients.appendChild(addIngredientRow(ingredientCounter++));
}

function populateIngredientRows(ingredients) {
  els.ingredients.replaceChildren();
  ingredientCounter = 0;

  ingredients.forEach((ingredient) => {
    const row = addIngredientRow(ingredientCounter++);
    row.querySelector(".ingredientAmount").value = ingredient.count;
    row.querySelector(".ingredientUnit").value = unitMapToDisplay.get(ingredient.unit) ?? "";
    row.querySelector(".ingredientName").value = ingredient.name;
    els.ingredients.appendChild(row);
  });
}

/* ---------- Open the form ---------- */

function clearFormErrors() {
  els.formError.textContent = "";
  Object.values(fieldFor).forEach((field) => {
    field.removeAttribute("aria-invalid");
  });
}

export function openRecipeForm(recipeId = null) {
  let recipe = null;

  if (recipeId !== null) {
    recipe = state.recipes.find((r) => r.id === recipeId);
    if (!recipe || recipe.authorId !== state.currentAuthor) {
      showStatus("You can only edit your own recipes.");
      return;
    }
  }

  editingId = recipeId;
  els.form.reset();
  clearFormErrors();
  showStatus("");

  if (recipe === null) {
    populateIngredientRows([{ count: 1, unit: null, name: "" }]);
    els.saveButton.textContent = "Save Recipe";
    els.revisionMessage.textContent = "Private recipes appear only in your own collection.";
    showSection(els.formSection, "Add a Recipe");
  } else {
    els.title.value = recipe.title;
    els.servings.value = recipe.servings;
    els.visibility.value = recipe.visibility;
    populateIngredientRows(recipe.ingredients);
    els.instructions.value = recipe.instructions;
    els.saveButton.textContent = "Save Changes";
    els.revisionMessage.textContent =
      recipe.visibility === "public"
        ? "Saving creates a new revision and preserves the previous published revision."
        : "Saving updates your private recipe.";
    showSection(els.formSection, "Edit a Recipe");
  }

  els.title.focus();
}

/* ---------- Read, validate, save ---------- */

export function getRecipeFormData() {
  const rows = els.ingredients.querySelectorAll(".ingredient-row");
  return {
    title: els.title.value.trim(),
    servings: Number(els.servings.value),
    visibility: els.visibility.value,
    ingredients: Array.from(rows).map((row) => ({
      count: Number(row.querySelector(".ingredientAmount").value.trim()),
      unit: unitMapToJson.get(row.querySelector(".ingredientUnit").value.trim()) ?? null,
      name: row.querySelector(".ingredientName").value.trim(),
    })),
    instructions: els.instructions.value.trim(),
  };
}

function showFormErrors(errors) {
  errors.forEach((error) => {
    fieldFor[error.field].setAttribute("aria-invalid", "true");
  });
  els.formError.textContent = errors.map((error) => error.message).join(" ");

  const first = fieldFor[errors[0].field];
  const focusTarget = first.querySelector("input") ?? first;
  focusTarget.focus();
}

export async function submitRecipeForm(event) {
  event.preventDefault();
  const formData = getRecipeFormData();

  clearFormErrors();

  const errors = validateRecipeFormData(formData);
  if (errors.length > 0) {
    showFormErrors(errors);
    return;
  }

  els.saveButton.disabled = true;   // prevents double submits during the await
  let cached;
  try {
    const updated = await applyRecipeSave(formData, editingId);
    cached = commitRecipes(updated);
  } catch (error) {
    if (error instanceof AuthExpiredError) {
      showSessionExpired();
      els.formError.textContent =
        "Your session expired, so nothing was saved. Your entries are still here. " +
        "Log in again using the notice at the top of the page, then press Save.";
    } else {
      els.formError.textContent =
        "Your recipe could not be saved: " + error.message + " Your entries are still here.";
    }
    els.formError.focus();
    return;
  } finally {
    els.saveButton.disabled = false;
  }

  const wasEditing = editingId !== null;
  editingId = null;
  onFinished(
    wasEditing
      ? "Your recipe changes were saved."
      : "Your recipe was added to your collection."
  );

  // onFinished sets the status itself, so this warning has to come after it.
  if (!cached) {
    showStatus(
      IS_ONLINE_MODE
        ? "Saved to the server, but this browser couldn't cache it. It will reload on your next visit."
        : "Warning: this browser couldn't store your recipe. It will be lost when you reload."
    );
  }
}

export function cancelRecipeForm() {
  editingId = null;
  onFinished("Changes canceled. Nothing was saved.");
}
