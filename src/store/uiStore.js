import { createStore } from 'redux';
import { useCallback, useSyncExternalStore } from 'react';
import { isView } from '../config/navigation.js';

export const THEMES = ['munnicato', 'munnicato-light'];

function initialState() {
  const safeRead = (storageName, key) => {
    if (typeof window === 'undefined') return null;
    try {
      return window[storageName]?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };
  const savedTheme = safeRead('localStorage', 'munnicato-theme');
  const sidebar = safeRead('sessionStorage', 'munnicato-sidebar');
  const tooltips = safeRead('localStorage', 'munnicato-tooltips');
  const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : 'studio';
  return {
    theme: THEMES.includes(savedTheme) ? savedTheme : 'munnicato',
    view: isView(hash) ? hash : 'studio',
    sidebarCollapsed: sidebar === 'collapsed',
    mobileNavOpen: false,
    tooltipEnabled: tooltips !== 'off',
  };
}

export function uiReducer(state = initialState(), action) {
  switch (action.type) {
    case 'ui/theme':
      return THEMES.includes(action.value) ? { ...state, theme: action.value } : state;
    case 'ui/view':
      return isView(action.value) ? { ...state, view: action.value } : state;
    case 'ui/sidebar':
      return { ...state, sidebarCollapsed: Boolean(action.value) };
    case 'ui/mobile-navigation':
      return { ...state, mobileNavOpen: Boolean(action.value) };
    case 'ui/tooltip-preference':
      return { ...state, tooltipEnabled: Boolean(action.value) };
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
      document.documentElement.setAttribute('data-theme', next.theme);
    }
    if (next.tooltipEnabled !== previous.tooltipEnabled) {
      try {
        window.localStorage.setItem('munnicato-tooltips', next.tooltipEnabled ? 'on' : 'off');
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
  document.documentElement.setAttribute('data-theme', previous.theme);
}
