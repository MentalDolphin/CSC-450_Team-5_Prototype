const isNonEmptyArrayOrNull = (v) => v === null || Array.isArray(v);

function isValidIngredient(i) {
  return (
    typeof i.name === "string" && i.name.trim() !== "" &&
    Number.isInteger(i.count) && i.count > 0 &&
    (typeof i.unit === "string" || i.unit === null)
  );
}

/** Shape the server accepts. */
export function validateRecipeSubmission(r, { hasId = false } = {}) {
  return (
    (!hasId || Number.isInteger(r.id)) &&
    typeof r.title === "string" &&
    typeof r.instructions === "string" &&
    Number.isInteger(r.servings) && r.servings >= 1 && r.servings <= 1000 &&
    ["public", "private"].includes(r.visibility) &&
    Array.isArray(r.ingredients) && r.ingredients.every(isValidIngredient)
  );
}

/** Shape we trust coming out of localStorage. */
export function isValidStoredRecipe(r) {
  return (
    r !== null && typeof r === "object" &&
    typeof r.id === "number" && typeof r.authorId === "number" &&
    typeof r.title === "string" && typeof r.instructions === "string" &&
    Number.isInteger(r.servings) && r.servings >= 1 && r.servings <= 1000 &&
    Number.isInteger(r.revision) && r.revision >= 1 &&
    ["public", "private"].includes(r.visibility) &&
    r.availRevisions != null &&
    isNonEmptyArrayOrNull(r.availRevisions.pub) &&
    isNonEmptyArrayOrNull(r.availRevisions.priv) &&
    r.history instanceof Map
  );
}

/** Pure form validation: returns [{ field, message }], no DOM access. */
export function validateRecipeFormData(f) {
  const errors = [];
  if (f.title === "" || f.title.length > 120)
    errors.push({ field: "title", message: "Enter a recipe name between 1 and 120 characters." });
  if (!Number.isInteger(f.servings) || f.servings < 1 || f.servings > 1000)
    errors.push({ field: "servings", message: "Servings must be a whole number from 1 to 1000." });
  if (f.ingredients.length === 0 || !f.ingredients.every(isValidIngredient))
    errors.push({ field: "ingredients", message: "Every ingredient needs a name and a whole-number amount of at least 1." });
  if (f.instructions === "")
    errors.push({ field: "instructions", message: "Enter the instructions." });
  return errors;
}