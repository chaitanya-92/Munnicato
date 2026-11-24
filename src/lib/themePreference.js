export const LIGHT_THEME = 'munnicato-light';
// Keep the exported legacy identifier for compatibility; it is not selectable.
export const DARK_THEME = 'munnicato';
export const THEME_IDS = [LIGHT_THEME];
export function applyDocumentTheme() {
  document.documentElement.setAttribute('data-theme', LIGHT_THEME);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#F3F6F0');
}
