// This allows accounting for different variations within the JSON unit field
// Here, we can map them to what is displayed.
export const unitMapToDisplay = new Map([
  [null, ""],
  ["", ""],
  ["cup", "cups"],
  ["cups", "cups"],
  ["tsp", "teaspoons"],
  ["teaspoon", "teaspoons"],
  ["teaspoons", "teaspoons"],
  ["tbsp", "tablespoons"],
  ["tablespoon", "tablespoons"],
  ["tablespoons", "tablespoons"],
  ["g", "grams"],
  ["gram", "grams"],
  ["grams", "grams"],
]);

export const unitDisplayList = new Set(unitMapToDisplay.values());

// This is used for converting units in JSON that is sent to server.
export const unitMapToJson = new Map([
  ["", null],
  ["cup", "cup"],
  ["cups", "cup"],
  ["teaspoon", "tsp"],
  ["teaspoons", "tsp"],
  ["tablespoon", "tbsp"],
  ["tablespoons", "tbsp"],
  ["gram", "g"],
  ["grams", "g"],
]);