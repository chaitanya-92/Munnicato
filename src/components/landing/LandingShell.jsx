import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import { uiStore } from '../../store/uiStore.js';
import { DARK_THEME, LIGHT_THEME, LANDING_THEME_KEY, readLandingTheme, applyDocumentTheme } from '../../lib/themePreference.js';
const LandingThemeContext = createContext(null);
export function useLandingTheme() { return useContext(LandingThemeContext); }
export default function LandingShell({ children }) {
  const [theme,setTheme]=useState(readLandingTheme);
  useLayoutEffect(()=>{
    applyDocumentTheme(theme);
    return ()=>applyDocumentTheme(uiStore.getState().theme);
  },[theme]);
  function toggleTheme(){
    const next=theme===LIGHT_THEME?DARK_THEME:LIGHT_THEME;
    try { localStorage.setItem(LANDING_THEME_KEY,next); } catch {}
    setTheme(next);
  }
  return <LandingThemeContext.Provider value={{theme,toggleTheme}}><div className="landing-shell" data-theme={theme}>{children}</div></LandingThemeContext.Provider>;
}
