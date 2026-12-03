const nameOrder = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function parseIngredientSearch(value) {
  // Bounds are checked in JavaScript as well as HTML. Validation improves
  // input quality; safe DOM rendering is the actual XSS protection.
  if (typeof value !== "string" || value.length > 1000) {
    throw new Error("Enter no more than 1,000 characters.");
  }

  const terms = value.split(/[,\r\n]+/)
    .map((term) => term.trim().replace(/\s+/g, " ").toLowerCase())
    .filter((term) => term !== "");

  if (terms.length === 0) {
    throw new Error("Enter at least one ingredient.");
  }
  if (terms.length > 20) {
    throw new Error("Enter no more than 20 ingredients.");
  }
  if (terms.some((term) => term.length > 60)) {
    throw new Error("Each ingredient must be 60 characters or fewer.");
  }

  // Accept letters, numbers, spaces and common ingredient punctuation.
  // Apostrophes remain valid (e.g. baker's yeast).
  if (terms.some((term) =>
    !/^[\p{L}\p{M}\p{N} '\u2019().%/\-]+$/u.test(term) ||
    !/[\p{L}\p{N}]/u.test(term)
  )) {
    throw new Error(
      "Use ingredient names with letters, numbers, spaces, or common punctuation " +
      "(apostrophes, hyphens, parentheses, periods, % and /)."
    );
  }

  return [...new Set(terms)];
}

export function filterRecipes(recipes, { currentAuthor, onlyMine, visibility, servings, query, ingredientTerms }) {
  const q = query.toLowerCase();
  return recipes.filter((r) => {
    if (r.visibility !== "public" && r.authorId !== currentAuthor) return false; // canViewRecipe
    if (onlyMine && r.authorId !== currentAuthor) return false;
    if (visibility !== "all" && r.visibility !== visibility) return false;
    if (servings === "1-2" && r.servings > 2) return false;
    if (servings === "3-4" && (r.servings < 3 || r.servings > 4)) return false;
    if (servings === "5-plus" && r.servings < 5) return false;

    const names = r.ingredients.map((i) => i.name.toLowerCase());
    if (ingredientTerms.length) {
      return ingredientTerms.every((t) => names.some((n) => n.includes(t)));
    }
    return !q || r.title.toLowerCase().includes(q) || names.some((n) => n.includes(q));
  });
}

export function sortRecipes(list, mode) {
  const byName = (a, b) => nameOrder.compare(a.title, b.title);
  const sorters = {
    "title-asc": byName,
    "title-desc": (a, b) => byName(b, a),
    "servings-asc": (a, b) => a.servings - b.servings || byName(a, b),
    "servings-desc": (a, b) => b.servings - a.servings || byName(a, b),
  };
  return sorters[mode] ? [...list].sort(sorters[mode]) : list;
}