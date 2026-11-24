import React from 'react';
import { LIGHT_THEME } from '../../lib/themePreference.js';

/** Global light theme is initialized before React; the public shell inherits it. */
export default function LandingShell({ children }) {
  return <div className="landing-shell" data-theme={LIGHT_THEME}>{children}</div>;
}
