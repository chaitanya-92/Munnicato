import {WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import React from 'react';
import { LayoutGroup } from 'motion/react';
import { AnimatedNavGroup, SlidingIndicator } from '../components/motion/PremiumMotion.jsx';
import DaisySelect from '../components/ui/SelectControl.jsx';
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
} from 'lucide-react';
import {
  DEFAULT_LEARNING_SETTINGS,
  activeLearningCards,
  NUDGE_DURATIONS,
  NUDGE_INTERVALS,
} from '../config/learningNudges.js';

import VoiceSettings from '../features/settings/VoiceSettings.jsx';
import AppearanceSettings from '../features/settings/AppearanceSettings.jsx';
import AccountSettings from '../features/settings/AccountSettings.jsx';
import SettingToggle from '../components/ui/ToggleField.jsx';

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
  quickGuideEnabled = true,
  onQuickGuideChange,
  settingsShortcut,
  onSettingsShortcutHandled,
  focusTooltips = false,
  onTooltipSectionFocused,
  onChange,
  onSignOut,
  onOpenGrowth,
}) {
  const typesSelected = ['words', 'phrases', 'questions'].filter((key) => settings[key]);
  const [styleHover, setStyleHover] = React.useState(null);
  const [category, setCategory] = React.useState('companion');
  const [previewExpanded, setPreviewExpanded] = React.useState(false);
  const sample = React.useMemo(() => activeLearningCards(settings)[0], [settings.words, settings.phrases, settings.questions]);
  const [saved, setSaved] = React.useState(false);
  React.useEffect(() => { if (settingsShortcut) { setCategory(settingsShortcut.category); onSettingsShortcutHandled?.(); } }, [settingsShortcut, onSettingsShortcutHandled]);
  React.useEffect(() => { if (focusTooltips) setCategory('appearance'); }, [focusTooltips]);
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
  }, [focusTooltips, onTooltipSectionFocused, category]);

  const cloudDirty = JSON.stringify(settings) !== JSON.stringify(savedSettings);
  const dirty = cloudDirty || tooltipEnabled !== savedTooltipEnabled || browserPrefsDirty;
  React.useEffect(() => { if (dirty) setSaved(false); }, [dirty]);
  return (
    <section
      className="settings-page max-w-6xl mx-auto pt-0 pb-0 mb-0 space-y-3"
      aria-label="Settings"
    >
      <WorkspacePageHeader className="settings-page-header" title="Settings" description="Control your learning experience, reminders and account."/>
      {error && (
        <div className="settings-sync-error" role="alert">
          {error} Your changes are still local until you successfully save them.
        </div>
      )}

      <div className="settings-control-grid">
        <AnimatedNavGroup className="settings-category-rail" itemClassName="settings-category-button" ariaLabel="Settings categories" rounded={false} items={[
          {value:'companion',label:'Learning Companion',icon:Bell},
          {value:'content',label:'Learning content',icon:BookOpen},
          {value:'practice',label:'Practice preferences',icon:Mic2},
          {value:'voice',label:'Voice',icon:Mic2},
          {value:'appearance',label:'Workspace appearance',icon:Eye},
          {value:'navigation',label:'Navigation and layout',icon:LayoutPanelTop},
          {value:'account',label:'Account and integrations',icon:Settings2},
        ]} value={category} onChange={setCategory}/>
        <div className="settings-active-category studio-fade" key={category}>
        {['companion','content','practice'].includes(category) && (
      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4 ui-reveal">
        <div className="flex items-center gap-3">
          <span className="settings-section-icon">
            <Bell size={20} />
          </span>
          <div>
            <h2 className="font-semibold text-base">{category === "content" ? "Learning content" : category === "practice" ? "Practice preferences" : "Learning Companion"}</h2>
            <p className="text-xs text-base-content/60 mt-1">
              Short vocabulary, phrase and question cards while you use Munnicato.
            </p>
          </div>
        </div>
{category === "companion" && <>
        <SettingToggle
          label="Continuous learning pop-ups"
          description="Show a different bite-sized learning card automatically at your chosen frequency. Off by default."
          checked={settings.enabled}
          disabled={loading || saving}
          onChange={(value) => onChange({ enabled: value })}
          icon={settings.enabled ? Bell : BellOff}
        />
</>}
{category === "content" && <>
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
</>}
{category === "companion" && <>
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
                  title: 'Floating capsule',
                  caption: 'A compact companion at the bottom right',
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
</>}
{category === "practice" && <>
        <SettingToggle label="Quick guide" description="Show contextual onboarding carousels and the Quick guide button. Turn off to hide them across the workspace. Changes apply immediately on this browser." checked={quickGuideEnabled} onChange={onQuickGuideChange} icon={Mic2}/>
        <SettingToggle
          label="Pause during recordings"
          description="Keep practice distraction-free while recording, reviewing a take or uploading media."
          checked={settings.pauseDuringRecording}
          disabled={loading || saving}
          onChange={(value) => onChange({ pauseDuringRecording: value })}
          icon={Mic2}
        />
</>}
        {category === "companion" && <div className="settings-footer-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={loading || saving}
            onClick={() => setPreviewExpanded(v => !v)}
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
        </div>}
        {category === 'companion' && <div className="settings-isolated-preview"><span className="premium-kicker">LIVE PREVIEW · NOT A REMINDER</span><div className={'settings-preview-stage is-' + settings.presentation}><button type="button" className="settings-preview-capsule" onClick={() => setPreviewExpanded(v => !v)} aria-expanded={previewExpanded}><Bell size={15}/> Learning Companion <span>·</span> {settings.presentation === 'ticker' ? 'Bottom ticker' : 'Floating capsule'}</button>{previewExpanded && <div className="settings-preview-card studio-reveal" role="region" aria-label="Learning Companion sample">{sample ? <><span className="premium-kicker">{sample.type}</span><strong className="block">{sample.title}</strong><p>{sample.meaning}</p><p className="text-base-content/70 mt-2">{sample.example}</p></> : <p>Enable a learning content type to preview its card.</p>}<button className="btn btn-ghost btn-xs" type="button" onClick={() => setPreviewExpanded(false)}>Close preview</button></div>}</div></div>}
        <p className="text-xs text-base-content/55 leading-5">
          These are in-app reminders, not browser notifications. Pop-ups never appear over dialogs
          and you can dismiss or switch them off at any time. Motion is reduced when your device
          requests it.
        </p>
      </div>

        )}
      {['appearance','navigation'].includes(category) && <AppearanceSettings
        category={category}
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
      />}
      {category === 'voice' && <VoiceSettings/>}
      {category === 'account' && <><AccountSettings status={status} onSignOut={onSignOut} />{onOpenGrowth&&<div className="muni-panel"><h3 className="font-semibold">Growth Journal privacy</h3><p className="text-sm">Manage private journal personalization, saved entries and export. Journal entries are not sent to AI providers.</p><button type="button" className="btn btn-outline btn-sm" onClick={onOpenGrowth}>Open Growth Journal settings</button></div>}</>}
      </div></div>
      {saved && !dirty && !saving && !error && <p className="premium-save-status" role="status"><Check size={15}/> Preferences saved</p>}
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
            <AsyncButton className="btn btn-primary btn-sm settings-save-button" disabled={loading||(cloudDirty&&!status?.connected)} pending={saving} pendingLabel="Saving…" icon={Check} onClick={async()=>{setSaved(false);const ok=await onSave();if(ok===true)setSaved(true);}}>Save settings</AsyncButton>
          </div>
        </footer>
      )}
    </section>
  );
}
