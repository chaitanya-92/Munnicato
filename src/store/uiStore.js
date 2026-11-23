import { createStore } from 'redux';
import { useCallback, useSyncExternalStore } from 'react';
import { isView } from '../config/navigation.js';

export const THEMES = ['munnicato', 'munnicato-light'];

function initialState() {
  const safeRead = (storage, key) => {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  };
  const savedTheme =
    typeof window !== 'undefined' ? safeRead(window.localStorage, 'munnicato-theme') : null;
  const sidebar =
    typeof window !== 'undefined' ? safeRead(window.sessionStorage, 'munnicato-sidebar') : null;
  const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : 'studio';
  return {
    theme: THEMES.includes(savedTheme) ? savedTheme : 'munnicato',
    view: isView(hash) ? hash : 'studio',
    sidebarCollapsed: sidebar === 'collapsed',
    mobileNavOpen: false,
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
