import * as api from "./api.js";
import { state } from "./state.js";
import { STORAGE_META_KEY } from "./config.js";

export async function checkAuthData() {
  try {
    const auth = await api.getAuthData();
    if (Number.isInteger(auth.uid)) state.currentAuthor = auth.uid;

    const savedStr = localStorage.getItem(STORAGE_META_KEY);
    const saved = savedStr ? JSON.parse(savedStr) : null;

    if (auth.sessionIsValid === false) {
      location.replace("login");
      return false;
    }
    const userChanged = saved && (saved.uid ? auth.uid !== saved.uid : auth.email !== saved.email);
    if (userChanged) localStorage.clear();
    if (!saved || userChanged || !saved.uid) {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(auth));
    }
    return true;
  } catch (error) {
    console.log(error.message);
  }
}