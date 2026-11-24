import React from 'react';

/** The marketing site is light by default, independently of saved workspace preferences. */
export default function LandingShell({ children }) {
  return <div className="landing-shell" data-theme="munnicato-light">{children}</div>;
}
