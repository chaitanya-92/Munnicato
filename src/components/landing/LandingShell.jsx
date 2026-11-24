import React, { useLayoutEffect } from 'react';
import { uiStore } from '../../store/uiStore.js';
import { LIGHT_THEME, applyDocumentTheme } from '../../lib/themePreference.js';

/** Public marketing surfaces are always light; the workspace owns its own preference. */
export default function LandingShell({ children }) {
  useLayoutEffect(() => {
    applyDocumentTheme(LIGHT_THEME);
    return () => applyDocumentTheme(uiStore.getState().theme);
  }, []);
  return <div className="landing-shell" data-theme={LIGHT_THEME}>{children}</div>;
}
