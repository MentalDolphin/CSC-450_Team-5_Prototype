export const STORAGE_KEY = "recipevault-readable-v1";
export const STORAGE_META_KEY = "recipevault-readable-meta-v1";

const params = new URLSearchParams(location.search);
export const IS_ONLINE_MODE = params.get("sync") !== "0";
