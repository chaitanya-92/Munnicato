import React from 'react';
import { LayoutGroup } from 'motion/react';
import { AnimatedSegmentedControl, SlidingIndicator } from '../components/motion/PremiumMotion.jsx';
import DaisySelect from '../components/DaisySelect.jsx';
import DriveAccessStatus from '../components/DriveAccessStatus.jsx';
import ElasticSlider from '../components/reactbits/ElasticSlider.jsx';
import {
  Bell,
  BellOff,
  BookOpen,
  Check,
  Clock3,
  LayoutPanelTop,
  MessageCircleQuestion,
  Mic2,
  RotateCcw,
  Settings2,
  ShieldCheck,
  BellRing,
  PanelBottom,
  Type,
  UserRound,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
  Moon,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_LEARNING_SETTINGS,
  NUDGE_DURATIONS,
  NUDGE_INTERVALS,
} from '../config/learningNudges.js';

function SettingToggle({ label, description, checked, onChange, disabled = false, icon: Icon }) {
  return (
    <label className={'settings-toggle-row ' + (disabled ? 'is-disabled' : '')}>
      <span className="settings-toggle-icon">
        <Icon size={18} />
      </span>
      <span className="flex-1 min-w-0">
        <strong className="block text-sm">{label}</strong>
        <span className="block text-xs text-base-content/60 mt-1 leading-5">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="toggle toggle-primary toggle-sm shrink-0"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
      />
    </label>
  );
}

export default function SettingsView({
  settings,
  savedSettings,
  onSave,
  onDiscard,
  loading,
  saving,
  error,
  status,
  sidebarCollapsed,
  onSidebarCollapsed,
  navigationMode = 'sidebar',
  onNavigationModeChange,
  motionIntensity = 70,
  onMotionIntensityChange,
  theme,
  onThemeChange,
  tooltipEnabled,
  savedTooltipEnabled,
  browserPrefsDirty = false,
  onTooltipChange,
  focusTooltips = false,
  onTooltipSectionFocused,
  onChange,
  onPreview,
  onSignOut,
}) {
  const typesSelected = ['words', 'phrases', 'questions'].filter((key) => settings[key]);
  const [themeHover, setThemeHover] = React.useState(null);
  const [styleHover, setStyleHover] = React.useState(null);
  React.useEffect(() => {
    if (!focusTooltips) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById('tooltip-preferences');
      if (!section) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      section.querySelector('[role="switch"]')?.focus({ preventScroll: true });
      onTooltipSectionFocused?.();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusTooltips, onTooltipSectionFocused]);

  const cloudDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);
  const dirty = cloudDirty || tooltipEnabled !== savedTooltipEnabled || browserPrefsDirty;
  return (
    <section
      className="settings-page max-w-4xl mx-auto pt-0 pb-0 mb-0 space-y-3"
      aria-label="Settings"
    >
      <header className="settings-page-header flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Settings2 size={20} className="text-primary" /> Settings
          </h1>
          <p className="text-xs mt-1 text-base-content/60">
            Control your learning experience, reminders and account.
          </p>
        </div>
      </header>
      {error && (
        <div className="settings-sync-error" role="alert">
          {error} Your changes are still local until you successfully save them.
        </div>
      )}

      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4 ui-reveal">
        <div className="flex items-center gap-3">
          <span className="settings-section-icon">
            <Bell size={20} />
          </span>
          <div>
            <h2 className="font-semibold text-base">Learning pop-ups</h2>
            <p className="text-xs text-base-content/60 mt-1">
              Short vocabulary, phrase and question cards while you use Munnicato.
            </p>
          </div>
        </div>
        <SettingToggle
          label="Continuous learning pop-ups"
          description="Show a different bite-sized learning card automatically at your chosen frequency. Off by default."
          checked={settings.enabled}
          disabled={loading || saving}
          onChange={(value) => onChange({ enabled: value })}
          icon={settings.enabled ? Bell : BellOff}
        />
        <div className="grid gap-2 ui-cascade">
          <p className="text-xs font-bold uppercase tracking-wider text-base-content/55">
            What should appear?
          </p>
          <SettingToggle
            label="Vocabulary words"
            description="A new word, its meaning and a real sentence using it."
            checked={settings.words}
            disabled={
              loading ||
              saving ||
              (settings.enabled && settings.words && typesSelected.length === 1)
            }
            onChange={(value) => onChange({ words: value })}
            icon={BookOpen}
          />
          <SettingToggle
            label="Useful phrases"
            description="Natural expressions with their meaning and an example."
            checked={settings.phrases}
            disabled={
              loading ||
              saving ||
              (settings.enabled && settings.phrases && typesSelected.length === 1)
            }
            onChange={(value) => onChange({ phrases: value })}
            icon={Type}
          />
          <SettingToggle
            label="Better questions"
            description="Useful question structures and examples for conversations."
            checked={settings.questions}
            disabled={
              loading ||
              saving ||
              (settings.enabled && settings.questions && typesSelected.length === 1)
            }
            onChange={(value) => onChange({ questions: value })}
            icon={MessageCircleQuestion}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="text-xs flex flex-col gap-1.5">
            <span className="font-semibold flex items-center gap-1.5">
              <Clock3 size={14} /> New card every
            </span>
            <DaisySelect
              label="Popup frequency"
              disabled={loading || saving}
              value={settings.intervalSeconds}
              onChange={(value) => onChange({ intervalSeconds: value })}
              options={NUDGE_INTERVALS.map((seconds) => ({
                value: seconds,
                label:
                  seconds < 60
                    ? seconds + ' seconds'
                    : seconds / 60 + (seconds === 60 ? ' minute' : ' minutes'),
              }))}
            />
          </div>
          <div className="text-xs flex flex-col gap-1.5">
            <span className="font-semibold flex items-center gap-1.5">
              <Eye size={14} /> Keep each card visible for
            </span>
            <DaisySelect
              label="Popup duration"
              disabled={loading || saving}
              value={settings.displaySeconds}
              onChange={(value) => onChange({ displaySeconds: value })}
              options={NUDGE_DURATIONS.map((seconds) => ({
                value: seconds,
                label: seconds + ' seconds',
              }))}
            />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold mb-2 flex gap-1.5 items-center">
            <LayoutPanelTop size={14} /> Display style
          </p>
          <LayoutGroup id="munnicato-settings-presentation">
            <div className="grid gap-2 sm:grid-cols-2" onPointerLeave={() => setStyleHover(null)}>
              {[
                {
                  id: 'card',
                  title: 'Floating card',
                  caption: 'A lively pop-up at the bottom right',
                },
                {
                  id: 'ticker',
                  title: 'Bottom ticker',
                  caption: 'A compact animated learning banner',
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={loading || saving}
                  aria-pressed={settings.presentation === item.id}
                  onClick={() => onChange({ presentation: item.id })}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setStyleHover(item.id);
                  }}
                  onFocus={() => setStyleHover(item.id)}
                  onBlur={() => setStyleHover(null)}
                  className={
                    'settings-style-choice card motion-card-option ' +
                    (settings.presentation === item.id ? 'is-selected' : '')
                  }
                >
                  <SlidingIndicator
                    active={settings.presentation === item.id}
                    hovered={styleHover === item.id}
                    rounded={false}
                  />
                  <span className="font-semibold text-sm">{item.title}</span>
                  <span className="text-xs text-base-content/60">{item.caption}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>
        <SettingToggle
          label="Pause during recordings"
          description="Keep practice distraction-free while recording, reviewing a take or uploading media."
          checked={settings.pauseDuringRecording}
          disabled={loading || saving}
          onChange={(value) => onChange({ pauseDuringRecording: value })}
          icon={Mic2}
        />
        <div className="settings-footer-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={loading || saving}
            onClick={() => onPreview(settings)}
          >
            <BellRing size={15} /> Show sample pop-up
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={loading || saving}
            onClick={() => onChange({ ...DEFAULT_LEARNING_SETTINGS })}
          >
            <RotateCcw size={14} /> Restore defaults
          </button>
        </div>
        <p className="text-xs text-base-content/55 leading-5">
          These are in-app reminders, not browser notifications. Pop-ups never appear over dialogs
          and you can dismiss or switch them off at any time. Motion is reduced when your device
          requests it.
        </p>
      </div>

      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-3 ui-reveal">
        <h2 className="font-semibold text-base">Workspace appearance</h2>
        <fieldset className="space-y-2" aria-label="Color theme">
          <legend className="text-xs font-semibold text-base-content/70">Color theme</legend>
          <LayoutGroup id="munnicato-settings-theme">
            <div
              className="join w-full max-w-sm theme-chooser"
              role="radiogroup"
              aria-label="Color theme"
              onPointerLeave={() => setThemeHover(null)}
            >
              {[
                { value: 'munnicato', label: 'Dark', icon: Moon },
                { value: 'munnicato-light', label: 'Light', icon: Sun },
              ].map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className={
                    'join-item theme-choice motion-pill-item ' +
                    (theme === value ? 'is-active' : '')
                  }
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setThemeHover(value);
                  }}
                  // Text, icon, and the label surface all choose the same
                  // theme directly. Relying solely on a visually-hidden radio
                  // input's synthetic change event can delay pointer selection.
                  onClick={(event) => {
                    if (event.target.tagName !== 'INPUT' && theme !== value) onThemeChange(value);
                  }}
                  onFocus={() => setThemeHover(value)}
                  onBlur={() => setThemeHover(null)}
                >
                  <SlidingIndicator
                    active={theme === value}
                    hovered={themeHover === value}
                    rounded={false}
                  />
                  <input
                    type="radio"
                    className="theme-controller sr-only"
                    name="munnicato-color-theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => onThemeChange(value)}
                    aria-label={label + ' theme'}
                  />
                  <span className="motion-pill-content">
                    <Icon size={16} aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                </label>
              ))}
            </div>
          </LayoutGroup>
          <p className="text-xs text-base-content/55">
            Theme applies immediately and is remembered in this browser. It does not call the
            settings API.
          </p>
        </fieldset>
        <div className="divider my-0" aria-hidden="true" />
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
          Navigation and motion preferences apply immediately and are saved in this browser, without
          a settings API request.
        </p>
        <div id="tooltip-preferences" className="space-y-2 tooltip-preferences">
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
            Your choice is saved in this browser only when you press Save settings. No Google Drive
            or settings API request is needed for tooltip-only changes.
          </p>
        </div>
      </div>

      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4 ui-reveal">
        <div className="flex items-center gap-3">
          <span className="settings-section-icon">
            <UserRound size={19} />
          </span>
          <div>
            <h2 className="font-semibold text-base">Account and privacy</h2>
            <p className="text-xs text-base-content/60 mt-1">
              Your signed-in Google account and personal preferences.
            </p>
          </div>
        </div>
        <div className="settings-account-identity">
          {status?.user?.picture ? (
            <img
              src={status.user.picture}
              alt=""
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <UserRound size={23} className="text-primary" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {status?.user?.name || 'Not signed in'}
            </p>
            <p className="text-xs text-base-content/60 truncate">
              {status?.user?.email || 'Connect your Google account to save preferences.'}
            </p>
          </div>
          {status?.connected && (
            <span className="badge badge-success badge-outline gap-1">
              <ShieldCheck size={13} /> Connected
            </span>
          )}
        </div>
        <p className="text-xs text-base-content/60 leading-5">
          Your recordings remain private in Google Drive. Your learning pop-up preferences are saved
          to your account in Firestore and sync across signed-in devices. Saved topic bookmarks stay
          on this device.
        </p>
        <div className="divider my-0" aria-hidden="true" />
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-base-content/75">Google Drive permissions</h3>
          <p className="text-xs text-base-content/55">
            Munnicato checks Drive permissions when you save a recording. You can also test your
            access manually here; opening Studio or Voice Recorder never starts a check.
          </p>
          <DriveAccessStatus connected={status?.connected} />
        </div>
        {status?.connected && (
          <button type="button" className="btn btn-outline btn-sm self-start" onClick={onSignOut}>
            <LogOut size={15} /> Sign out of Munnicato
          </button>
        )}
      </div>
      {(dirty || saving) && (
        <footer className="settings-save-dock" aria-label="Unsaved settings actions">
          <span className="sr-only" role="status" aria-live="polite">
            {saving
              ? 'Saving changes'
              : error
                ? 'Previous save failed; changes are unsaved'
                : 'Unsaved changes'}
          </span>
          <div className="settings-save-actions" role="group" aria-label="Save learning settings">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={loading || saving}
              onClick={onDiscard}
            >
              Discard changes
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm settings-save-button"
              disabled={loading || saving || (cloudDirty && !status?.connected)}
              onClick={onSave}
            >
              {saving ? (
                <span className="loading loading-spinner loading-xs" aria-hidden="true" />
              ) : (
                <Check size={15} aria-hidden="true" />
              )}
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </footer>
      )}
    </section>
  );
}
