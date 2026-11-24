export const DARK_THEME = 'munnicato';
export const LIGHT_THEME = 'munnicato-light';
export const THEME_IDS = [DARK_THEME, LIGHT_THEME];
export const LANDING_THEME_KEY = 'munnicato-landing-theme';
export function readLandingTheme() {
  try {
    const value = window.localStorage.getItem(LANDING_THEME_KEY);
    return THEME_IDS.includes(value) ? value : LIGHT_THEME;
  } catch { return LIGHT_THEME; }
}
export function applyDocumentTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme===DARK_THEME?'#111D19':'#F3F6F0');
}
