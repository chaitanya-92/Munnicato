import { useState } from 'react';

export default function useBrowserPreferences({
  theme,
  sidebarCollapsed,
  navigationMode,
  motionIntensity,
  tooltipEnabled,
  setTheme,
  setSidebarCollapsed,
  setNavigationMode,
  setMotionIntensity,
}) {
  const [tooltipDraft, setTooltipDraft] = useState(() => tooltipEnabled);
  // UI preferences preview immediately; Save accepts them, Discard restores them.
  const [savedBrowserPrefs, setSavedBrowserPrefs] = useState(() => ({
    theme,
    sidebarCollapsed,
    navigationMode,
    motionIntensity,
  }));
  const currentBrowserPrefs = { theme, sidebarCollapsed, navigationMode, motionIntensity };
  const browserPrefsDirty =
    JSON.stringify(currentBrowserPrefs) !== JSON.stringify(savedBrowserPrefs);
  const commitBrowserPrefs = () => setSavedBrowserPrefs({ ...currentBrowserPrefs });
  const discardBrowserPrefs = () => {
    setTheme(savedBrowserPrefs.theme);
    setSidebarCollapsed(savedBrowserPrefs.sidebarCollapsed);
    setNavigationMode(savedBrowserPrefs.navigationMode);
    setMotionIntensity(savedBrowserPrefs.motionIntensity);
  };
  return {
    tooltipDraft,
    setTooltipDraft,
    browserPrefsDirty,
    commitBrowserPrefs,
    discardBrowserPrefs,
  };
}
