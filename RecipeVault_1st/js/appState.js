// One mutable object instead of scattered `let` globals.
// Imported bindings are read-only, but object properties aren't.
export const state = {
  currentAuthor: 1,
  recipes: null,             // null = not loaded yet
  serverAvailRecipes: null,
};