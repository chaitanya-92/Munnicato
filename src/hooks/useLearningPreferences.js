import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_LEARNING_SETTINGS,
  normalizeLearningSettings,
  validateLearningSettings,
} from '../config/learningNudges.js';
import { request } from '../lib/api.js';

export default function useLearningPreferences({
  status,
  tooltipDraft,
  tooltipEnabled,
  setTooltipEnabled,
  browserPrefsDirty,
  commitBrowserPrefs,
  setMessage,
}) {
  const [learningSettings, setLearningSettings] = useState(() => ({
      ...DEFAULT_LEARNING_SETTINGS,
    })),
    [learningDraft, setLearningDraft] = useState(() => ({ ...DEFAULT_LEARNING_SETTINGS })),
    [nudgeSuppressed, setNudgeSuppressed] = useState(false),
    [learningSettingsLoading, setLearningSettingsLoading] = useState(true),
    [learningSettingsSaving, setLearningSettingsSaving] = useState(false),
    [learningSettingsError, setLearningSettingsError] = useState(''),
    [previewNudgeVersion, setPreviewNudgeVersion] = useState(0),
    [learningPreviewSettings, setLearningPreviewSettings] = useState(null);
  const settingsLoadId = useRef(0);
  const saveLock = useRef(false);
  const settingsAccountRef = useRef(null);
  settingsAccountRef.current = status?.connected ? status?.user?.id : null;

  useEffect(() => {
    const requestId = ++settingsLoadId.current;
    const userId = status?.connected ? status?.user?.id : null;
    if (!status) return undefined;
    setLearningSettingsSaving(false);
    if (!userId) {
      setLearningSettings({ ...DEFAULT_LEARNING_SETTINGS });
      setLearningDraft({ ...DEFAULT_LEARNING_SETTINGS });
      setNudgeSuppressed(false);
      setLearningSettingsLoading(false);
      setLearningSettingsError('');
      return undefined;
    }
    setLearningSettingsLoading(true);
    setLearningSettingsError('');
    request('/api/settings')
      .then((saved) => {
        if (requestId !== settingsLoadId.current) return;
        const normalized = normalizeLearningSettings(saved);
        setLearningSettings(normalized);
        setLearningDraft(normalized);
        setNudgeSuppressed(false);
      })
      .catch((cause) => {
        if (requestId !== settingsLoadId.current) return;
        setLearningSettings({ ...DEFAULT_LEARNING_SETTINGS });
        setLearningDraft({ ...DEFAULT_LEARNING_SETTINGS });
        setLearningSettingsError('Could not load preferences: ' + cause.message);
      })
      .finally(() => {
        if (requestId === settingsLoadId.current) setLearningSettingsLoading(false);
      });
    return () => {
      settingsLoadId.current += 1;
    };
  }, [status?.connected, status?.user?.id]);

  // Draft changes are local. Only the Save settings button sends a PUT.
  const saveLearningSettings = async (draft) => {
    if (learningSettingsLoading || learningSettingsSaving || saveLock.current) return false;
    let validated;
    try {
      validated = validateLearningSettings(draft);
    } catch (cause) {
      setLearningSettingsError(cause.message);
      return false;
    }
    const cloudChanged = JSON.stringify(validated) !== JSON.stringify(learningSettings);
    const tooltipChanged = tooltipDraft !== tooltipEnabled;
    if (!cloudChanged && !tooltipChanged && !browserPrefsDirty) return true;

    // Tooltip visibility is a browser-only UI setting. Saving only this
    // preference must never issue a redundant settings PUT request.
    if (!cloudChanged) {
      if (tooltipChanged) setTooltipEnabled(tooltipDraft);
      commitBrowserPrefs();
      setLearningSettingsError('');
      return true;
    }
    if (!status?.connected) return false;
    const userId = status.user.id;
    saveLock.current = true;
    setLearningSettingsSaving(true);
    setLearningSettingsError('');
    try {
      const saved = await request('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });
      if (settingsAccountRef.current !== userId) return false;
      const normalized = normalizeLearningSettings(saved);
      setLearningSettings(normalized);
      setLearningDraft(normalized);
      setNudgeSuppressed(false);
      // Commit local-only preferences after the cloud save succeeds, avoiding
      // half-saved Settings state if the cloud request failed.
      if (tooltipChanged) setTooltipEnabled(tooltipDraft);
      commitBrowserPrefs();
      return true;
    } catch (cause) {
      if (settingsAccountRef.current === userId) {
        setLearningSettingsError('Unable to save settings: ' + cause.message);
      }
      return false;
    } finally {
      saveLock.current = false;
      if (settingsAccountRef.current === userId) setLearningSettingsSaving(false);
    }
  };

  return {
    learningSettings,
    learningDraft,
    setLearningDraft,
    nudgeSuppressed,
    setNudgeSuppressed,
    learningSettingsLoading,
    learningSettingsSaving,
    learningSettingsError,
    setLearningSettingsError,
    previewNudgeVersion,
    setPreviewNudgeVersion,
    learningPreviewSettings,
    setLearningPreviewSettings,
    saveLearningSettings,
  };
}
