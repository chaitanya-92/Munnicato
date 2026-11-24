import React from 'react';
import { LayoutGroup } from 'motion/react';
import { AnimatedSegmentedControl, SlidingIndicator } from '../components/motion/PremiumMotion.jsx';
import DaisySelect from '../components/DaisySelect.jsx';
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
  BellRing,
  Type,
  Eye,
  AlertCircle,
} from 'lucide-react';
import {
  DEFAULT_LEARNING_SETTINGS,
  NUDGE_DURATIONS,
  NUDGE_INTERVALS,
} from '../config/learningNudges.js';

import AppearanceSettings from '../features/settings/AppearanceSettings.jsx';
import AccountSettings from '../features/settings/AccountSettings.jsx';
import SettingToggle from '../features/settings/SettingToggle.jsx';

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

      <AppearanceSettings
        {...{
          theme,
          onThemeChange,
          navigationMode,
          onNavigationModeChange,
          sidebarCollapsed,
          onSidebarCollapsed,
          motionIntensity,
          onMotionIntensityChange,
          tooltipEnabled,
          onTooltipChange,
        }}
      />

      <AccountSettings status={status} onSignOut={onSignOut} />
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
