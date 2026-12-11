import { state } from "./appState.js";
import { STORAGE_META_KEY } from "./config.js";
import { validateRecipeSubmission } from "./recipeValidation.js";

/** Thrown whenever the server says the session is no longer valid. */
export class AuthExpiredError extends Error {
  constructor(message = "Your session has expired.") {
    super(message);
    this.name = "AuthExpiredError";
  }
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (response.status === 403) {
    throw new AuthExpiredError();
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`${url} returned ${response.status}: ${body}`);
  }
  return response.json();
}

async function postJson(url, data) {
  return fetchJson(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(data),
  });
}

async function getAuthData() {
  return fetchJson("api/get-authdata/");
}

/**
 * Confirms the session is valid and records who is logged in.
 * Throws AuthExpiredError if the session has expired. Other failures (such as
 * a network error) are logged and ignored so the app can run from its cache.
 */
export async function checkAuthData() {
  try {
    const auth = await getAuthData();
    if (auth.sessionIsValid === false) {
      throw new AuthExpiredError();
    }
    if (Number.isInteger(auth.uid)) {
      state.currentAuthor = auth.uid;
    }

    const savedStr = localStorage.getItem(STORAGE_META_KEY);
    const saved = savedStr ? JSON.parse(savedStr) : null;
    const userChanged =
      saved && (saved.uid ? auth.uid !== saved.uid : auth.email !== saved.email);

    if (userChanged) {
      localStorage.clear();
    }
    if (!saved || userChanged || !saved.uid) {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(auth));
    }
  } catch (error) {
    if (error instanceof AuthExpiredError) {
      throw error;
    }
    console.log(error.message);
  }
}

export async function getAvailableRecipes() {
  return fetchJson("api/get-available-recipes/");
}

export async function getRecipe(id, revision = null) {
  if (!Number.isInteger(id)) {
    throw new TypeError(`getRecipe: bad id ${id}`);
  }
  let url = `api/get-recipe/?id=${id}`;
  if (revision !== null) {
    url += `&revid=${revision}`;
  }
  return fetchJson(url);
}

export async function getRecipeRevisions(id) {
  const r = await fetchJson(`api/get-recipe-revisions/?id=${id}`);
  return { pub: r.publicRevisions, priv: r.privateRevisions };
}

export async function createRecipe(data) {
  if (!validateRecipeSubmission(data)) {
    throw new Error("Recipe failed validation.");
  }
  return postJson("api/create-new-recipe/", data);
}

export async function updateRecipe(data) {
  if (!validateRecipeSubmission(data, { hasId: true })) {
    throw new Error("Recipe failed validation.");
  }
  return postJson("api/update-recipe/", data);
}
