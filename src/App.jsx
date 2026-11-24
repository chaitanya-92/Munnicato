import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import AppToast from './components/AppToast.jsx';
import { PRACTICE_MODES } from './config/practice.js';
import {
  DEFAULT_LEARNING_SETTINGS,
  normalizeLearningSettings,
  validateLearningSettings,
} from './config/learningNudges.js';
import { request } from './lib/api.js';
import { uploadRecordingDirect } from './lib/directUpload.js';
import { totalScore } from './lib/format.js';
import { measureAudioBlob } from './lib/audioAnalysis.js';
import { verifyPlayableVideoBlob } from './lib/mediaValidation.js';
import Header from './components/Header.jsx';
import DeleteConfirm from './components/DeleteConfirm.jsx';
import RecordingDetails from './components/RecordingDetails.jsx';
import RecordingEditDialog from './components/RecordingEditDialog.jsx';
import StudioView from './views/StudioView.jsx';
import InsightsView from './views/InsightsView.jsx';
import RecordingsView from './views/RecordingsView.jsx';
import VoiceRecorderView from './views/VoiceRecorderView.jsx';
import VideoEditor from './components/VideoEditor.jsx';
import RecordingModeDialog from './components/RecordingModeDialog.jsx';
import Sidebar from './components/Sidebar.jsx';
import PrivateAccessGate from './components/PrivateAccessGate.jsx';

import VocabularyView from './views/VocabularyView.jsx';

import SettingsView from './views/SettingsView.jsx';
import LearningNudgeOverlay from './components/LearningNudgeOverlay.jsx';
import TooltipHelpNudge from './components/TooltipHelpNudge.jsx';
import TooltipLayer from './components/TooltipLayer.jsx';
import { isView } from './config/navigation.js';
import { useUiSelector, useUiSetter } from './store/uiStore.js';

// React Bits visuals are code-split: users do not download them in regular sidebar mode.
const LandingPage = React.lazy(() => import('./views/LandingPage.jsx'));
// Learning routes are loaded only on first visit; the recording studio remains
// in the startup bundle to keep camera and microphone launch instantaneous.
const CoachView = React.lazy(() => import('./views/CoachView.jsx'));
const PronunciationView = React.lazy(() => import('./views/PronunciationView.jsx'));
const QuestionsView = React.lazy(() => import('./views/QuestionsView.jsx'));
const SpeakingTopicsView = React.lazy(() => import('./views/SpeakingTopicsView.jsx'));
const DockNavigation = React.lazy(() => import('./components/reactbits/DockNavigation.jsx'));

export default function App() {
  const view = useUiSelector((state) => state.view);
  const setView = useUiSetter('setView');
  const theme = useUiSelector((state) => state.theme);
  const setTheme = useUiSetter('setTheme');
  const sidebarCollapsed = useUiSelector((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUiSetter('setSidebarCollapsed');
  const mobileNavOpen = useUiSelector((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiSetter('setMobileNavOpen');
  const navigationMode = useUiSelector((state) => state.navigationMode);
  const setNavigationMode = useUiSetter('setNavigationMode');
  const motionIntensity = useUiSelector((state) => state.motionIntensity);
  const setMotionIntensity = useUiSetter('setMotionIntensity');
  const tooltipEnabled = useUiSelector((state) => state.tooltipEnabled);
  const setTooltipEnabled = useUiSetter('setTooltipEnabled');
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
  const [focusTooltipSettings, setFocusTooltipSettings] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null),
    [editingRecord, setEditingRecord] = useState(null),
    [deleting, setDeleting] = useState(false),
    [deleteError, setDeleteError] = useState(''),
    [practiceChoice, setPracticeChoice] = useState(null),
    [speakingTopic, setSpeakingTopic] = useState(null),
    [learningSettings, setLearningSettings] = useState(() => ({ ...DEFAULT_LEARNING_SETTINGS })),
    [learningDraft, setLearningDraft] = useState(() => ({ ...DEFAULT_LEARNING_SETTINGS })),
    [nudgeSuppressed, setNudgeSuppressed] = useState(false),
    [learningSettingsLoading, setLearningSettingsLoading] = useState(true),
    [learningSettingsSaving, setLearningSettingsSaving] = useState(false),
    [learningSettingsError, setLearningSettingsError] = useState(''),
    [previewNudgeVersion, setPreviewNudgeVersion] = useState(0),
    [learningPreviewSettings, setLearningPreviewSettings] = useState(null),
    [voicePractice, setVoicePractice] = useState(null),
    [voiceBusy, setVoiceBusy] = useState(false),
    [search, setSearch] = useState(''),
    [aiConsent, setAiConsent] = useState(false),
    [status, setStatus] = useState(null),
    [libraryError, setLibraryError] = useState(''),
    [records, setRecords] = useState([]),
    [loadingRecords, setLoadingRecords] = useState(true),
    [mode, setMode] = useState('free'),
    [topic, setTopic] = useState(''),
    [duration, setDuration] = useState(300),
    [phase, setPhase] = useState('idle'),
    [stream, setStream] = useState(null),
    [seconds, setSeconds] = useState(0),
    [videoBlob, setVideoBlob] = useState(null),
    [exportKind, setExportKind] = useState('video'),
    [editing, setEditing] = useState(false),
    [audioBlob, setAudioBlob] = useState(null),
    [selected, setSelected] = useState(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [saving, setSaving] = useState(false),
    [uploadFailure, setUploadFailure] = useState(null),
    [cameras, setCameras] = useState([]),
    [mics, setMics] = useState([]),
    [cameraId, setCameraId] = useState(''),
    [micId, setMicId] = useState(''),
    [cameraBusy, setCameraBusy] = useState(false);
  const pendingRef = useRef({ phase: 'idle', voiceBusy: false, saving: false, editing: false });
  const cameraGeneration = useRef(0);
  const libraryRequestId = useRef(0);
  const recordingActive = useRef(false);
  const settingsLoadId = useRef(0);
  const settingsAccountRef = useRef(null);
  settingsAccountRef.current = status?.connected ? status?.user?.id : null;
  const unsavedLearningSettings =
    JSON.stringify(learningDraft) !== JSON.stringify(learningSettings) ||
    tooltipDraft !== tooltipEnabled ||
    (view === 'settings' && browserPrefsDirty);
  pendingRef.current = { phase, voiceBusy, saving, editing, unsavedLearningSettings };
  const dismissToast = useCallback(() => {
    setError('');
    setMessage('');
  }, []);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const requestId = ++settingsLoadId.current;
    const userId = status?.connected ? status?.user?.id : null;
    if (!status) return undefined;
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
    if (learningSettingsLoading || learningSettingsSaving) return false;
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
      setMessage('Preferences saved.');
      return true;
    }
    if (!status?.connected) return false;
    const userId = status.user.id;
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
      setMessage('Settings saved successfully.');
      return true;
    } catch (cause) {
      if (settingsAccountRef.current === userId) {
        setLearningSettingsError('Unable to save settings: ' + cause.message);
      }
      return false;
    } finally {
      if (settingsAccountRef.current === userId) setLearningSettingsSaving(false);
    }
  };

  // Messages dismiss automatically; errors stay slightly longer to be readable.
  // Clearing the old timer on each change prevents a previous toast from
  // dismissing a newer notification.
  useEffect(() => {
    if (!error && !message) return undefined;
    const timeout = window.setTimeout(
      () => {
        setError('');
        setMessage('');
      },
      error ? 4500 : 3000,
    );
    return () => window.clearTimeout(timeout);
  }, [error, message]);

  useEffect(() => {
    if (!['recording', 'processing', 'review'].includes(phase) && !voiceBusy && !saving && !editing)
      return;
    const preventAccidentalClose = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', preventAccidentalClose);
    return () => window.removeEventListener('beforeunload', preventAccidentalClose);
  }, [phase, voiceBusy, saving, editing]);
  const navigate = (next, force = false) => {
    if (next === view) return true;
    if (!force && view === 'settings' && unsavedLearningSettings) {
      setError('Save or discard your settings changes before leaving Settings.');
      return false;
    }
    if (
      !force &&
      ((next !== 'studio' &&
        (phase === 'recording' || phase === 'review' || phase === 'processing')) ||
        (next !== 'voice' && voiceBusy) ||
        saving ||
        editing)
    ) {
      setError('Finish, save or discard your recording before navigating.');
      return false;
    }
    if (next !== 'studio') {
      cameraGeneration.current += 1;
      media.current?.getTracks().forEach((t) => t.stop());
      media.current = null;
      setStream(null);
      setPhase('idle');
    }
    setView(next);
    window.history.pushState(null, '', '#' + next);
    window.scrollTo(0, 0);
    return true;
  };
  useEffect(() => {
    const change = () => {
      const value = window.location.hash.slice(1);
      const next = isView(value) ? value : 'studio';
      const {
        phase: currentPhase,
        voiceBusy: currentVoiceBusy,
        saving: currentSaving,
        editing: currentEditing,
        unsavedLearningSettings: currentUnsavedSettings,
      } = pendingRef.current;
      const hasUnsavedVideo =
        next !== 'studio' && ['recording', 'review', 'processing'].includes(currentPhase);
      const hasUnsavedVoice = next !== 'voice' && currentVoiceBusy;
      if (
        (currentUnsavedSettings && next !== 'settings') ||
        hasUnsavedVideo ||
        hasUnsavedVoice ||
        currentSaving ||
        currentEditing
      ) {
        window.history.replaceState(
          null,
          '',
          '#' + (currentUnsavedSettings ? 'settings' : currentVoiceBusy ? 'voice' : 'studio'),
        );
        setError(
          currentUnsavedSettings
            ? 'Save or discard settings changes before navigating.'
            : 'Save or discard your current recording before switching views.',
        );
        return;
      }
      if (next !== 'studio') {
        cameraGeneration.current += 1;
        media.current?.getTracks().forEach((track) => track.stop());
        media.current = null;
        setStream(null);
        setPhase('idle');
      }
      setView(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    window.addEventListener('popstate', change);
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('popstate', change);
    };
  }, []);
  const player = useRef(),
    media = useRef(),
    videoRec = useRef(),
    audioRec = useRef(),
    videoParts = useRef([]),
    audioParts = useRef([]),
    interval = useRef(),
    startAt = useRef(0);
  const videoUrl = useMemo(() => (videoBlob ? URL.createObjectURL(videoBlob) : null), [videoBlob]);
  const audioUrl = useMemo(
    () => (exportKind === 'audio' && audioBlob ? URL.createObjectURL(audioBlob) : null),
    [audioBlob, exportKind],
  );
  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    },
    [audioUrl],
  );
  useEffect(
    () => () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    },
    [videoUrl],
  );
  const load = async () => {
    // StrictMode can start this request twice. Only the newest request may
    // update library state, including when an earlier request finishes last.
    const requestId = ++libraryRequestId.current;
    const isCurrent = () => requestId === libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const data = await request('/api/status');
      if (!isCurrent()) return;
      setStatus(data);
      if (data.connected) {
        try {
          const recordings = await request('/api/recordings');
          if (isCurrent()) {
            setRecords(recordings);
            setLibraryError('');
          }
        } catch (e) {
          if (isCurrent()) {
            // A failed Refresh should not erase recordings already fetched.
            setLibraryError(
              'Your recordings could not be loaded. Check storage configuration or retry.',
            );
          }
        }
      } else if (isCurrent()) {
        setRecords([]);
        setLibraryError('');
      }
    } catch (e) {
      if (isCurrent()) {
        setStatus({ connected: false, oauthConfigured: false });
        setError(
          import.meta.env.PROD
            ? 'Munnicato is temporarily unavailable. Please try again shortly.'
            : 'Unable to reach the Munnicato backend. Start npm run dev and check port 3000.',
        );
        setLibraryError('');
      }
    } finally {
      if (isCurrent()) setLoadingRecords(false);
    }
  };
  // Manual Refresh only re-queries the library. Session status is already
  // known; re-check it only if the recording request reports expired auth.
  const refreshRecords = async () => {
    if (!status?.connected) return load();
    const requestId = ++libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const recordings = await request('/api/recordings');
      if (requestId === libraryRequestId.current) {
        setRecords(recordings);
        setLibraryError('');
      }
    } catch (cause) {
      if (requestId !== libraryRequestId.current) return;
      if (cause.httpStatus === 401 || cause.httpStatus === 403) {
        await load();
        return;
      }
      setLibraryError(
        'Unable to refresh recordings. Your previously loaded sessions are still available.',
      );
    } finally {
      if (requestId === libraryRequestId.current) setLoadingRecords(false);
    }
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('auth_error');
    if (code) {
      const errors = {
        not_approved:
          'This account is not approved. Check ALLOWED_GOOGLE_EMAILS and restart the backend.',
        no_approved_emails: 'Add at least one address to ALLOWED_GOOGLE_EMAILS in .env.',
        oauth_unconfigured: 'Google OAuth credentials are missing.',
        google_denied: 'Google login was cancelled or denied.',
        invalid_state: 'Login session expired. Please retry.',
        session_error: 'The session could not be saved.',
        login_failed: 'Google login failed. Check OAuth client settings and test users.',
      };
      setError(errors[code] || 'Sign-in failed. Please retry.');
      url.searchParams.delete('auth_error');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
    load();
    return () => {
      clearInterval(interval.current);
      media.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  const modes = status?.modes || PRACTICE_MODES,
    chosen = modes.find((m) => m.id === mode) || modes[0];
  const release = () => {
    cameraGeneration.current += 1;
    media.current?.getTracks().forEach((t) => t.stop());
    media.current = null;
    setStream(null);
    setPhase('idle');
  };
  const openCamera = async () => {
    if (cameraBusy || recordingActive.current || saving || ['review', 'processing'].includes(phase))
      return;
    const generation = ++cameraGeneration.current;
    setCameraBusy(true);
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access requires HTTPS or localhost and a supported browser.');
      setCameraBusy(false);
      return;
    }
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: cameraId
          ? { deviceId: { ideal: cameraId } }
          : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: micId
          ? { deviceId: { ideal: micId } }
          : { echoCancellation: true, noiseSuppression: true },
      });
      if (generation !== cameraGeneration.current) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      media.current?.getTracks().forEach((track) => track.stop());
      media.current = nextStream;
      setStream(nextStream);
      setPhase('ready');
      for (const track of nextStream.getTracks()) {
        track.addEventListener(
          'ended',
          () => {
            if (media.current === nextStream && !recordingActive.current) release();
          },
          { once: true },
        );
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (generation !== cameraGeneration.current) return;
      setCameras(devices.filter((device) => device.kind === 'videoinput'));
      setMics(devices.filter((device) => device.kind === 'audioinput'));
    } catch (cause) {
      if (generation === cameraGeneration.current) {
        setError('Could not enable your camera and microphone: ' + cause.message);
        if (!media.current?.active) {
          setStream(null);
          setPhase('idle');
        }
      }
    } finally {
      if (generation === cameraGeneration.current) setCameraBusy(false);
    }
  };
  useEffect(() => {
    if (player.current && stream) {
      player.current.srcObject = stream;
      player.current.play().catch(() => {});
    }
  }, [stream, phase, view]);
  const finish = () => {
    if (!recordingActive.current) return;
    recordingActive.current = false;
    clearInterval(interval.current);
    setPhase('processing');
    if (videoRec.current?.state === 'recording') videoRec.current.stop();
    if (audioRec.current?.state === 'recording') audioRec.current.stop();
  };

  const start = () => {
    if (!media.current?.active || phase !== 'ready' || recordingActive.current || cameraBusy)
      return;
    try {
      if (!window.MediaRecorder) throw new Error('This browser does not support recording.');
      videoParts.current = [];
      audioParts.current = [];
      setVideoBlob(null);
      setAudioBlob(null);
      setExportKind('video');
      const vm = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const am = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const vr = new MediaRecorder(
        media.current,
        vm ? { mimeType: vm, videoBitsPerSecond: 1400000 } : {},
      );
      const ar = new MediaRecorder(
        new MediaStream(media.current.getAudioTracks()),
        am ? { mimeType: am } : {},
      );
      let completed = 0;
      let videoResult = null;
      let audioResult = null;
      const conclude = () => {
        completed += 1;
        if (completed !== 2) return;
        media.current?.getTracks().forEach((track) => track.stop());
        media.current = null;
        setStream(null);
        videoRec.current = null;
        audioRec.current = null;
        if (!videoResult?.size) {
          setError('No video frames were captured. Check camera permissions and retry.');
          setPhase('idle');
          return;
        }
        setVideoBlob(videoResult);
        setAudioBlob(audioResult?.size ? audioResult : null);
        setPhase('review');
      };
      vr.ondataavailable = (event) => {
        if (event.data.size) videoParts.current.push(event.data);
      };
      ar.ondataavailable = (event) => {
        if (event.data.size) audioParts.current.push(event.data);
      };
      vr.onstop = () => {
        videoResult = new Blob(videoParts.current, { type: vr.mimeType || 'video/webm' });
        conclude();
      };
      ar.onstop = () => {
        audioResult = new Blob(audioParts.current, { type: ar.mimeType || 'audio/webm' });
        conclude();
      };
      const failed = () => {
        setError('Recording failed. Please try again.');
        finish();
      };
      vr.onerror = failed;
      ar.onerror = failed;
      videoRec.current = vr;
      audioRec.current = ar;
      recordingActive.current = true;
      vr.start(1000);
      ar.start(1000);
      startAt.current = Date.now();
      setSeconds(0);
      setPhase('recording');
      interval.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startAt.current) / 1000);
        setSeconds(Math.min(duration, elapsed));
        if (elapsed >= duration) finish();
      }, 250);
    } catch (cause) {
      recordingActive.current = false;
      clearInterval(interval.current);
      try {
        if (videoRec.current?.state === 'recording') videoRec.current.stop();
        if (audioRec.current?.state === 'recording') audioRec.current.stop();
      } catch {
        /* Recorder may not have started. */
      }
      setError('Unable to start recording: ' + cause.message);
      setPhase(media.current?.active ? 'ready' : 'idle');
    }
  };
  const retake = () => {
    setUploadFailure(null);
    setVideoBlob(null);
    setAudioBlob(null);
    setExportKind('video');
    setSeconds(0);
    setPhase('idle');
  };
  const save = async () => {
    if (!status?.connected) return setError('Connect your Google account first');
    const isAudioOnly = exportKind === 'audio';
    if (isAudioOnly ? !audioBlob : !videoBlob) return;
    setSaving(true);
    setUploadFailure(null);
    setError('');
    setMessage('Uploading to your Google Drive…');
    const fd = new FormData();
    if (isAudioOnly) {
      fd.append('voice', audioBlob, audioBlob.type.includes('mp4') ? 'voice.m4a' : 'voice.webm');
    } else {
      fd.append('video', videoBlob, videoBlob.type.includes('mp4') ? 'video.mp4' : 'video.webm');
      if (audioBlob)
        fd.append(
          'audio',
          audioBlob,
          audioBlob.type.includes('mp4') ? 'speech.m4a' : 'speech.webm',
        );
    }
    const topicTitle = speakingTopic?.title || '';
    const sessionTitle = topicTitle
      ? topicTitle.slice(0, 80)
      : isAudioOnly
        ? 'Extracted voice recording'
        : chosen.name;
    const sessionPrompt = topicTitle ? '' : topic || chosen.prompt;
    fd.append('mode', mode);
    fd.append('title', sessionTitle);
    fd.append('prompt', sessionPrompt);
    if (topicTitle) fd.append('topic', topicTitle);

    fd.append('duration', String(seconds || duration));
    fd.append('aiConsent', aiConsent ? 'true' : 'false');
    try {
      if (!isAudioOnly) {
        setMessage('Checking that your video can play before upload…');
        await verifyPlayableVideoBlob(videoBlob);
      }
      setMessage('Uploading to your Google Drive…');
      const measurement = await measureAudioBlob(audioBlob);
      if (measurement) fd.append('audioAnalysis', JSON.stringify(measurement));
      const saved = import.meta.env.PROD
        ? await uploadRecordingDirect({
            blob: isAudioOnly ? audioBlob : videoBlob,
            kind: isAudioOnly ? 'audio' : 'video',
            title: sessionTitle,
            prompt: sessionPrompt,
            topic: topicTitle,
            mode,
            duration: seconds || duration,
            aiConsent,
            audioAnalysis: measurement,
          })
        : await request('/api/recordings', { method: 'POST', body: fd });
      setRecords((r) => [saved, ...r]);
      setSelected(saved);
      setSpeakingTopic(null);
      setMessage(isAudioOnly ? 'Audio saved to Google Drive.' : 'Video saved to Google Drive.');
      retake();
      release();
      navigate(isAudioOnly ? 'audio-recordings' : 'recordings', true);
    } catch (e) {
      setUploadFailure({
        message: e.message || 'Could not save this recording. Please retry.',
        code: e.code || null,
        action: e.action || 'retry',
        helpUrl: e.helpUrl || null,
      });
      setMessage('');
    } finally {
      setSaving(false);
    }
  };
  const applyVideoEdit = ({ blob, audioBlob: editedAudio, kind, duration: editedDuration }) => {
    if (kind === 'audio') {
      setVideoBlob(null);
      setAudioBlob(blob);
      setExportKind('audio');
    } else {
      setVideoBlob(blob);
      setAudioBlob(editedAudio);
      setExportKind('video');
    }
    setSeconds(Math.max(1, Math.round(editedDuration)));
    setEditing(false);
    setMessage(
      kind === 'audio' ? 'Extracted audio is ready to save.' : 'Edited video is ready to save.',
    );
  };

  const editSavedRecording = (record) => {
    setSelected(null);
    setEditingRecord(record);
  };
  const saveRecordingDetails = async (record, changes) => {
    const updated = await request('/api/recordings/' + encodeURIComponent(record.id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    setRecords((items) => items.map((item) => (item.id === record.id ? updated : item)));
    setSelected((current) => (current?.id === record.id ? updated : current));
    setEditingRecord(null);
    setMessage('Recording details saved.');
  };

  const remove = async (r) => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await request('/api/recordings/' + r.id, { method: 'DELETE' });
      setRecords((a) => a.filter((x) => x.id !== r.id));
      setSelected(null);
      setPendingDelete(null);
      setMessage('Recording deleted from Drive and library.');
    } catch (e) {
      setDeleteError('Could not delete recording: ' + e.message);
    } finally {
      setDeleting(false);
    }
  };
  const confirmDelete = (record) => {
    // A delete confirmation replaces (rather than stacks over) the detail viewer.
    setSelected(null);
    setDeleteError('');
    setPendingDelete(record);
  };
  const logout = async () => {
    if (['recording', 'processing', 'review'].includes(phase) || voiceBusy || saving || editing) {
      setError('Save or discard your recording before signing out.');
      return;
    }
    try {
      await request('/api/logout', { method: 'POST' });
      setStatus((current) => ({ ...current, connected: false, user: null }));
      libraryRequestId.current += 1;
      setLoadingRecords(false);
      setRecords([]);
      setLibraryError('');
      setSelected(null);
      release();
      navigate('studio', true);
    } catch (cause) {
      setError('Sign out failed: ' + cause.message);
    }
  };
  const launchPracticeMedia = (exercise, mediaType) => {
    if (!exercise) return;
    const target = mediaType === 'audio' ? 'voice' : 'studio';
    if (navigate(target) === false) return;
    const selectedTopic = exercise.speakingTopic || null;
    setMode(selectedTopic ? 'free' : exercise.mode || 'free');
    setTopic(selectedTopic ? '' : exercise.prompt || '');
    setSpeakingTopic(selectedTopic);
    setVoicePractice(mediaType === 'audio' ? exercise : null);
    setPracticeChoice(null);
  };
  const choosePracticeMedia = (mediaType) => {
    if (practiceChoice) launchPracticeMedia(practiceChoice, mediaType);
  };
  const [visibleCount, setVisibleCount] = useState(12);
  // Filter the one already-loaded library in memory. Switching Audio/Video tabs
  // never performs an additional Firestore or Google Drive request.
  // Recordings and insight summaries do not change on each recording-timer tick.
  // These arrays can contain hundreds of Drive records, so compute them only
  // when the underlying library/filter actually changes.
  const pageRecords = useMemo(
    () =>
      records.filter((r) =>
        view === 'audio-recordings'
          ? r.kind === 'audio' || r.mime?.startsWith('audio/')
          : r.kind !== 'audio' && !r.mime?.startsWith('audio/'),
      ),
    [records, view],
  );
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pageRecords.filter((r) =>
      [r.title, r.notes, r.prompt, r.topic, r.mode, r.kind]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [pageRecords, search]);
  const { todays, avg } = useMemo(() => {
    const today = new Date().toDateString();
    const todays = records.filter((r) => new Date(r.createdAt).toDateString() === today);
    const rated = records.map((r) => totalScore(r.analysis)).filter((x) => x != null);
    return {
      todays,
      avg: rated.length ? Math.round(rated.reduce((a, b) => a + b, 0) / rated.length) : null,
    };
  }, [records]);
  // The public landing view is static marketing content, not the private workspace.
  // Anonymous visitors get only a marketing page at the root URL; protected
  // workspace routes still require the existing invite-only access gate.
  const showLanding =
    view === 'welcome' ||
    (import.meta.env.PROD && status !== null && !status?.connected && !window.location.hash);
  if (showLanding) {
    return (
      <div data-theme={theme} className="landing-shell">
        <React.Suspense
          fallback={
            <div className="landing-load-skeleton" role="status">
              Loading Munnicato…
            </div>
          }
        >
          <LandingPage
            connected={Boolean(status?.connected)}
            onOpenWorkspace={() => {
              if (status?.connected) navigate('studio');
              else window.location.assign('/#studio');
            }}
            onOpenVoice={() => {
              if (status?.connected) navigate('voice');
              else window.location.assign('/#voice');
            }}
            onOpenDestination={(destination) => {
              if (!isView(destination) || destination === 'welcome') return;
              if (status?.connected) navigate(destination);
              else window.location.assign('/#' + destination);
            }}
          />
        </React.Suspense>
      </div>
    );
  }
  // Production remains invite-only: landing exposes no library, account, or API data.
  if (import.meta.env.PROD && !status?.connected) {
    return <PrivateAccessGate checking={status === null} error={error} />;
  }
  return (
    <div
      data-theme={theme}
      className={
        'workspace-shell min-h-screen' +
        (navigationMode === 'dock' ? ' shell-dock' : sidebarCollapsed ? ' shell-collapsed' : '')
      }
      data-tooltips={tooltipEnabled ? 'on' : 'off'}
    >
      <Header
        status={status}
        logout={logout}
        navigate={navigate}
        openSidebar={() => setMobileNavOpen(true)}
        collapsed={sidebarCollapsed}
        toggleCollapsed={() => setSidebarCollapsed((previous) => !previous)}
        navigationMode={navigationMode}
        view={view}
      />
      <Sidebar
        view={view}
        navigate={navigate}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
      />
      {navigationMode === 'dock' && (
        <React.Suspense fallback={null}>
          <DockNavigation
            view={view}
            navigate={navigate}
            intensity={motionIntensity}
            showLabels={tooltipEnabled}
          />
        </React.Suspense>
      )}
      <main id="home" className="min-w-0 flex-1 px-4 pb-6 sm:px-5 lg:px-6 xl:px-8">
        {libraryError && ['recordings', 'audio-recordings'].includes(view) && (
          <div className="alert alert-warning library-warning mt-4" role="alert">
            <span>{libraryError}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={refreshRecords}>
              Retry
            </button>
          </div>
        )}
        <React.Suspense
          fallback={
            <div
              className="workspace-page-loading flex min-h-[45dvh] items-center justify-center gap-3 text-sm text-base-content/60"
              role="status"
              aria-live="polite"
            >
              <span className="loading loading-spinner loading-sm" aria-hidden="true" />
              Loading workspace…
            </div>
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              className="workspace-page-frame"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReduced ? 0 : 0.2, ease: 'easeOut' }}
            >
              {view === 'studio' && (
                <StudioView
                  status={status}
                  cameraBusy={cameraBusy}
                  cameraError={
                    /camera|microphone|permission|recording failed|unable to start recording|video frames/i.test(
                      error,
                    )
                      ? error
                      : ''
                  }
                  practiceMode={chosen}
                  topic={topic}
                  speakingTopic={speakingTopic}
                  phase={phase}
                  videoBlob={videoBlob}
                  videoUrl={videoUrl}
                  audioUrl={audioUrl}
                  exportKind={exportKind}
                  stream={stream}
                  player={player}
                  seconds={seconds}
                  duration={duration}
                  openCamera={openCamera}
                  start={start}
                  release={release}
                  finish={finish}
                  retake={retake}
                  saving={saving}
                  save={save}
                  uploadFailure={uploadFailure}
                  edit={() => setEditing(true)}
                  aiConsent={aiConsent}
                  setAiConsent={setAiConsent}
                  cameraId={cameraId}
                  setCameraId={setCameraId}
                  cameras={cameras}
                  micId={micId}
                  setMicId={setMicId}
                  mics={mics}
                />
              )}
              {view === 'voice' && (
                <VoiceRecorderView
                  connected={status?.connected}
                  practice={voicePractice}
                  onPendingChange={setVoiceBusy}
                  onSaved={(recording) => {
                    setRecords((old) => [recording, ...old]);
                    setMessage('Voice recording saved to Google Drive.');
                    setSelected(recording);
                    setSpeakingTopic(null);
                    setVoicePractice(null);
                    navigate('audio-recordings', true);
                  }}
                />
              )}
              {view === 'topics' && (
                <SpeakingTopicsView
                  userId={status?.user?.id || 'guest'}
                  onPractice={(picked) =>
                    setPracticeChoice({ mode: 'free', speakingTopic: picked, label: picked.title })
                  }
                />
              )}
              {view === 'settings' && (
                <SettingsView
                  settings={learningDraft}
                  savedSettings={learningSettings}
                  loading={learningSettingsLoading}
                  saving={learningSettingsSaving}
                  error={learningSettingsError}
                  status={status}
                  sidebarCollapsed={sidebarCollapsed}
                  onSidebarCollapsed={setSidebarCollapsed}
                  navigationMode={navigationMode}
                  onNavigationModeChange={setNavigationMode}
                  motionIntensity={motionIntensity}
                  onMotionIntensityChange={setMotionIntensity}
                  theme={theme}
                  onThemeChange={setTheme}
                  tooltipEnabled={tooltipDraft}
                  savedTooltipEnabled={tooltipEnabled}
                  browserPrefsDirty={browserPrefsDirty}
                  onTooltipChange={setTooltipDraft}
                  focusTooltips={focusTooltipSettings}
                  onTooltipSectionFocused={() => setFocusTooltipSettings(false)}
                  onChange={(changes) =>
                    setLearningDraft((current) => ({ ...current, ...changes }))
                  }
                  onSave={() => saveLearningSettings(learningDraft)}
                  onDiscard={() => {
                    setLearningDraft({ ...learningSettings });
                    setTooltipDraft(tooltipEnabled);
                    discardBrowserPrefs();
                    setLearningSettingsError('');
                  }}
                  onPreview={(draft) => {
                    setLearningPreviewSettings({ ...draft });
                    setPreviewNudgeVersion((value) => value + 1);
                  }}
                  onSignOut={logout}
                />
              )}
              {view === 'coach' && (
                <CoachView
                  records={records}
                  connected={status?.connected}
                  onReview={(record) => setSelected(record)}
                  onPractice={setPracticeChoice}
                  onPracticeMedia={launchPracticeMedia}
                />
              )}
              {view === 'pronunciation' && (
                <PronunciationView userId={status?.user?.id || 'guest'} onPracticeMedia={launchPracticeMedia} />
              )}
              {view === 'vocabulary' && (
                <VocabularyView connected={status?.connected} onPractice={setPracticeChoice} />
              )}
              {view === 'questions' && (
                <QuestionsView
                  connected={status?.connected}
                  userId={status?.user?.id || 'guest'}
                  onPractice={setPracticeChoice}
                  onPracticeMedia={launchPracticeMedia}
                />
              )}
              {view === 'insights' && (
                <InsightsView
                  records={records}
                  todays={todays}
                  avg={avg}
                  onPractice={setPracticeChoice}
                />
              )}
              {['recordings', 'audio-recordings'].includes(view) && (
                <RecordingsView
                  mediaType={view === 'audio-recordings' ? 'audio' : 'video'}
                  records={pageRecords}
                  filteredRecords={filteredRecords}
                  search={search}
                  setSearch={setSearch}
                  visibleCount={visibleCount}
                  setVisibleCount={setVisibleCount}
                  status={status}
                  load={refreshRecords}
                  loadingRecords={loadingRecords}
                  setSelected={setSelected}
                  activeReviewId={selected?.id}
                  navigate={navigate}
                  onCreate={() => {
                    if (view === 'audio-recordings') {
                      setVoicePractice(null);
                      setSpeakingTopic(null);
                      navigate('voice');
                    } else {
                      setPracticeChoice({ mode: 'free', prompt: '' });
                    }
                  }}
                  onEdit={editSavedRecording}
                  onDelete={confirmDelete}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </React.Suspense>
      </main>
      <TooltipHelpNudge
        enabled={tooltipEnabled}
        onOpenSettings={() => {
          const result = navigate('settings');
          if (result !== false) setFocusTooltipSettings(true);
        }}
      />
      <LearningNudgeOverlay
        settings={{ ...learningSettings, enabled: learningSettings.enabled && !nudgeSuppressed }}
        paused={
          !status?.connected ||
          view === 'pronunciation' ||
          learningSettingsLoading ||
          Boolean(
            practiceChoice ||
            selected ||
            pendingDelete ||
            editingRecord ||
            editing ||
            mobileNavOpen,
          ) ||
          (learningSettings.pauseDuringRecording &&
            (voiceBusy || saving || ['recording', 'processing', 'review'].includes(phase)))
        }
        previewVersion={previewNudgeVersion}
        previewSettings={learningPreviewSettings}
        onDisable={() => {
          setNudgeSuppressed(true);
          setLearningDraft((current) => ({ ...current, enabled: false }));
          setMessage(
            'Learning pop-ups paused. Save your preference in Settings to turn them off permanently.',
          );
          navigate('settings');
        }}
        onOpenSettings={() => navigate('settings')}
        onOpenLearning={(target) => navigate(target)}
      />
      <AppToast error={error} message={message} onDismiss={dismissToast} />
      {tooltipEnabled && <TooltipLayer />}
      {practiceChoice && (
        <RecordingModeDialog
          exercise={practiceChoice}
          onClose={() => setPracticeChoice(null)}
          onChoose={choosePracticeMedia}
        />
      )}
      {editing && videoBlob && (
        <VideoEditor
          videoBlob={videoBlob}
          recordedSeconds={seconds}
          onClose={() => setEditing(false)}
          onApply={applyVideoEdit}
        />
      )}
      {selected && (
        <RecordingDetails
          key={selected.id}
          record={selected}
          close={() => setSelected(null)}
          remove={confirmDelete}
          edit={editSavedRecording}
        />
      )}
      {editingRecord && (
        <RecordingEditDialog
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={saveRecordingDetails}
        />
      )}
      {pendingDelete && (
        <DeleteConfirm
          key={pendingDelete.id}
          record={pendingDelete}
          cancel={() => {
            setPendingDelete(null);
            setDeleteError('');
          }}
          confirm={() => remove(pendingDelete)}
          deleting={deleting}
          error={deleteError}
        />
      )}
    </div>
  );
}
