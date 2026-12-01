import { createStore } from 'redux';
import { useCallback, useSyncExternalStore } from 'react';
import { isView } from '../config/navigation.js';

import { THEME_IDS, LIGHT_THEME, applyDocumentTheme } from '../lib/themePreference.js';
export const THEMES = THEME_IDS;

function initialState() {
  const safeRead = (storageName, key) => {
    if (typeof window === 'undefined') return null;
    try {
      return window[storageName]?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };
  const sidebar = safeRead('sessionStorage', 'munnicato-sidebar');
  const tooltips = safeRead('localStorage', 'munnicato-tooltips');
  const savedNavigation = safeRead('localStorage', 'munnicato-navigation-mode');
  const rawMotion = Number(safeRead('localStorage', 'munnicato-motion-intensity'));
  const motionIntensity =
    Number.isFinite(rawMotion) &&
    rawMotion >= 0 &&
    rawMotion <= 100 &&
    safeRead('localStorage', 'munnicato-motion-intensity') !== null
      ? rawMotion
      : 70;
  const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : 'daily-plan';
  return {
    theme: LIGHT_THEME,
    view: hash==='topics'?'studio':isView(hash) ? hash : 'daily-plan',
    sidebarCollapsed: sidebar === 'collapsed',
    mobileNavOpen: false,
    tooltipEnabled: tooltips !== 'off',
    navigationMode: savedNavigation === 'dock' ? 'dock' : 'sidebar',
    motionIntensity,
  };
}

export function uiReducer(state = initialState(), action) {
  // Redux must return the SAME reference for no-op UI actions. Otherwise
  // duplicate button/input events notify every subscribed part of the app.
  switch (action.type) {
    case 'ui/theme':
      return state.theme === LIGHT_THEME ? state : { ...state, theme: LIGHT_THEME };
    case 'ui/view':
      return isView(action.value) && state.view !== action.value
        ? { ...state, view: action.value }
        : state;
    case 'ui/sidebar': {
      const next = Boolean(action.value);
      return state.sidebarCollapsed === next ? state : { ...state, sidebarCollapsed: next };
    }
    case 'ui/mobile-navigation': {
      const next = Boolean(action.value);
      return state.mobileNavOpen === next ? state : { ...state, mobileNavOpen: next };
    }
    case 'ui/navigation-mode':
      return ['sidebar', 'dock'].includes(action.value) && state.navigationMode !== action.value
        ? { ...state, navigationMode: action.value }
        : state;
    case 'ui/motion-intensity': {
      const raw = Number(action.value);
      if (!Number.isFinite(raw)) return state;
      const next = Math.min(100, Math.max(0, raw));
      return next === state.motionIntensity ? state : { ...state, motionIntensity: next };
    }
    case 'ui/tooltip-preference': {
      const next = Boolean(action.value);
      return state.tooltipEnabled === next ? state : { ...state, tooltipEnabled: next };
    }
    default:
      return state;
  }
}

export const uiStore = createStore(uiReducer);

export const uiActions = {
  setTheme: (value) => ({ type: 'ui/theme', value }),
  setView: (value) => ({ type: 'ui/view', value }),
  setSidebarCollapsed: (value) => ({ type: 'ui/sidebar', value }),
  setMobileNavOpen: (value) => ({ type: 'ui/mobile-navigation', value }),
  setTooltipEnabled: (value) => ({ type: 'ui/tooltip-preference', value }),
  setNavigationMode: (value) => ({ type: 'ui/navigation-mode', value }),
  setMotionIntensity: (value) => ({ type: 'ui/motion-intensity', value }),
};

// React 19 built-in external-store subscription avoids an additional React
// wrapper dependency, while Redux is the single source of shared UI state.
export function useUiSelector(selector) {
  return useSyncExternalStore(
    uiStore.subscribe,
    () => selector(uiStore.getState()),
    () => selector(initialState()),
  );
}

export function useUiSetter(action) {
  return useCallback(
    (next) => {
      const key = {
        setTheme: 'theme',
        setView: 'view',
        setSidebarCollapsed: 'sidebarCollapsed',
        setMobileNavOpen: 'mobileNavOpen',
        setTooltipEnabled: 'tooltipEnabled',
        setNavigationMode: 'navigationMode',
        setMotionIntensity: 'motionIntensity',
      }[action];
      const value = typeof next === 'function' ? next(uiStore.getState()[key]) : next;
      uiStore.dispatch(uiActions[action](value));
    },
    [action],
  );
}

if (typeof window !== 'undefined') {
  let previous = uiStore.getState();
  uiStore.subscribe(() => {
    const next = uiStore.getState();
    if (next.theme !== previous.theme) {
      try {
        window.localStorage.setItem('munnicato-theme', next.theme);
      } catch {}
      applyDocumentTheme(next.theme);
    }
    if (next.tooltipEnabled !== previous.tooltipEnabled) {
      try {
        window.localStorage.setItem('munnicato-tooltips', next.tooltipEnabled ? 'on' : 'off');
      } catch {}
    }
    if (next.navigationMode !== previous.navigationMode) {
      try {
        window.localStorage.setItem('munnicato-navigation-mode', next.navigationMode);
      } catch {}
    }
    if (next.motionIntensity !== previous.motionIntensity) {
      try {
        window.localStorage.setItem('munnicato-motion-intensity', String(next.motionIntensity));
      } catch {}
    }
    if (next.sidebarCollapsed !== previous.sidebarCollapsed) {
      try {
        window.sessionStorage.setItem(
          'munnicato-sidebar',
          next.sidebarCollapsed ? 'collapsed' : 'expanded',
        );
      } catch {}
    }
    previous = next;
  });
  // Migrate existing browser preferences without changing unrelated settings.
  try { window.localStorage.setItem('munnicato-theme', LIGHT_THEME); window.localStorage.removeItem('munnicato-landing-theme'); } catch {}
  applyDocumentTheme();
}
