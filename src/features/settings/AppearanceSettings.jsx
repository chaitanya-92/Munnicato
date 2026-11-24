import React from 'react';
import {
  AnimatedSegmentedControl,
} from '../../components/motion/PremiumMotion.jsx';
import ElasticSlider from '../../components/reactbits/ElasticSlider.jsx';
import { LayoutPanelTop, PanelBottom, Eye, EyeOff } from 'lucide-react';
import { THEME_OPTIONS } from '../../config/appearance.js';
import SettingToggle from '../../components/ui/ToggleField.jsx';

export default function AppearanceSettings({
  category = 'appearance',
  navigationMode,
  onNavigationModeChange,
  sidebarCollapsed,
  onSidebarCollapsed,
  motionIntensity,
  onMotionIntensityChange,
  tooltipEnabled,
  onTooltipChange,
}) {
  return (
    <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-3 ui-reveal">
      <h2 className="font-semibold text-base">{category === "navigation" ? "Navigation and layout" : "Workspace appearance"}</h2>
      {category === "appearance" && <>
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-base-content/70">Workspace palette</h3>
        <div className="theme-palette-preview">
          <div className="theme-palette-swatches" aria-hidden="true"><i/><i/><i/></div>
          <div><strong>{THEME_OPTIONS[0].name}</strong><p className="muni-palette-description">Light appearance</p></div>
        </div>
        <p className="text-xs text-base-content/70">A consistent light appearance throughout Munnicato.</p>
      </div>
      </>}
      {category === "navigation" && <>
      <fieldset className="space-y-2" aria-label="Desktop navigation layout">
        <legend className="text-xs font-semibold text-base-content/75">Desktop navigation</legend>
        <AnimatedSegmentedControl
          ariaLabel="Desktop navigation style"
          className="join navigation-mode-choice"
          itemClassName="btn btn-sm join-item motion-segmented-option"
          items={[
            { value: 'sidebar', label: 'Sidebar', icon: LayoutPanelTop },
            { value: 'dock', label: 'Floating dock', icon: PanelBottom },
          ]}
          value={navigationMode}
          onChange={(next) => onNavigationModeChange?.(next)}
          rounded={false}
        />
        <p className="text-xs text-base-content/60">
          Choose a classic sidebar or a magnifying React Bits-style dock. Mobile always keeps the
          accessible menu.
        </p>
      </fieldset>
      {navigationMode === 'sidebar' ? (
        <SettingToggle
          label="Compact desktop sidebar"
          description="Use an icon-only sidebar to give your recording workspace more room. Saved in this browser session."
          checked={sidebarCollapsed}
          onChange={onSidebarCollapsed}
          icon={LayoutPanelTop}
        />
      ) : (
        <ElasticSlider
          value={motionIntensity}
          onChange={onMotionIntensityChange}
          min={0}
          max={100}
          step={5}
          label="Dock motion intensity"
        />
      )}
      <p className="text-xs text-base-content/60">
        Navigation and motion preferences apply immediately and are saved in this browser, without a
        settings API request.
      </p>
      </>}
      {category === "appearance" && <div id="tooltip-preferences" className="space-y-2 tooltip-preferences">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">Tooltip preferences</h3>
          <span className="badge badge-ghost badge-sm">Display hints</span>
        </div>
        <SettingToggle
          label="Show tooltips"
          description="Show short labels when hovering over icons and controls. Turn this off to hide visual hints; accessible button names stay available."
          checked={tooltipEnabled}
          onChange={onTooltipChange}
          icon={tooltipEnabled ? Eye : EyeOff}
        />
        <p className="text-xs text-base-content/55">
          Your choice is saved in this browser only when you press Save settings. No Google Drive or
          settings API request is needed for tooltip-only changes.
        </p>
      </div>}
    </div>
  );
}
