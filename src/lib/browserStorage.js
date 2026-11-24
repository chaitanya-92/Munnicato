export function readPreference(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
export function storePreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Browser-only enhancement, never an API request.
  }
}
