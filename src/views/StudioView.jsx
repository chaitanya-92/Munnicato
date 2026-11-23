import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AudioLines,
  Camera,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  CircleDot,
  Clock3,
  CloudUpload,
  Headphones,
  Lightbulb,
  Maximize2,
  Mic2,
  Minimize2,
  PanelRightOpen,
  X,
  Pencil,
  RefreshCw,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Square,
  Video,
  VideoOff,
} from 'lucide-react';
import DaisyDropdown from '../components/DaisyDropdown.jsx';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import { clock } from '../lib/format.js';

const guideStages = [
  { title: 'Prepare', subtitle: 'Choose a focus', icon: Lightbulb },
  { title: 'Record', subtitle: 'Speak naturally', icon: Mic2 },
  { title: 'Reflect', subtitle: 'Replay and improve', icon: Headphones },
];

// This is a VISUAL monitor only. It analyzes the already-authorized stream
// and never creates a second getUserMedia request, recording, or network call.
function useMicrophoneLevel(stream, enabled, barRef) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const audioTrack = stream?.getAudioTracks().find((track) => track.readyState === 'live');
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioTrack || !AudioContextClass || !enabled) {
      setAvailable(false);
      if (barRef.current) barRef.current.style.setProperty('--studio-mic-level', '0');
      return undefined;
    }

    let context;
    let source;
    let analyser;
    let frame = 0;
    let active = true;

    try {
      context = new AudioContextClass();
      source = context.createMediaStreamSource(stream);
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      setAvailable(true);
      const sample = () => {
        if (!active) return;
        analyser.getByteTimeDomainData(samples);
        let power = 0;
        for (let i = 0; i < samples.length; i += 1) {
          const centered = (samples[i] - 128) / 128;
          power += centered * centered;
        }
        const rms = Math.sqrt(power / samples.length);
        const level = Math.min(1, Math.max(0, (rms - 0.012) * 9));
        barRef.current?.style.setProperty('--studio-mic-level', String(level));
        frame = window.requestAnimationFrame(sample);
      };
      context.resume().catch(() => {});
      frame = window.requestAnimationFrame(sample);
    } catch {
      setAvailable(false);
    }
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      source?.disconnect();
      analyser?.disconnect();
      context?.close().catch(() => {});
      barRef.current?.style.setProperty('--studio-mic-level', '0');
    };
  }, [stream, enabled, barRef]);

  return available;
}

export default function StudioView({
  status,
  cameraBusy,
  cameraError = '',
  topic,
  speakingTopic,
  practiceMode,
  phase,
  videoBlob,
  videoUrl,
  audioUrl,
  exportKind,
  stream,
  player,
  seconds,
  duration,
  openCamera,
  start,
  release,
  finish,
  retake,
  saving,
  save,
  uploadFailure,
  edit,
  aiConsent,
  setAiConsent,
  cameraId,
  setCameraId,
  cameras,
  micId,
  setMicId,
  mics,
}) {
  const reduced = useReducedMotion();
  const previewRef = useRef(null);
  const meterRef = useRef(null);
  const guideReopenRef = useRef(null);
  const consentButtonRef = useRef(null);
  const restoreGuideFocusRef = useRef(false);
  const [devicesOpen, setDevicesOpen] = useState(false);
  // Consent remains opt-in and available in every capture/review phase, but
  // the large footer panel no longer occupies the camera-first workspace.
  const [consentOpen, setConsentOpen] = useState(false);
  // Closing the guide is a layout preference, not a change to practice/recording state.
  // Session storage retains it when navigating away and returning during this browser session.
  const [guideOpen, setGuideOpen] = useState(() => {
    try {
      return window.sessionStorage.getItem('munnicato-studio-guide') !== 'closed';
    } catch {
      return true;
    }
  });
  const changeGuide = (open) => {
    if (!open) restoreGuideFocusRef.current = true;
    setGuideOpen(open);
    try {
      window.sessionStorage.setItem('munnicato-studio-guide', open ? 'open' : 'closed');
    } catch {
      /* Browsers with storage restrictions still allow in-memory dismissal. */
    }
  };
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const [deviceIssue, setDeviceIssue] = useState('');

  useEffect(() => {
    if (!guideOpen && restoreGuideFocusRef.current) {
      guideReopenRef.current?.focus();
      restoreGuideFocusRef.current = false;
    }
  }, [guideOpen]);

  const hasCamera = Boolean(stream);
  const isLive = phase === 'recording';
  const inReview = phase === 'review';
  const busy = cameraBusy || saving || phase === 'processing';
  const hasMic = Boolean(stream?.getAudioTracks().some((track) => track.readyState === 'live'));
  const hasLevel = useMicrophoneLevel(stream, ['ready', 'recording'].includes(phase), meterRef);

  // Permission errors remain actionable after the global toast dismisses.
  useEffect(() => {
    if (cameraError) setDeviceIssue(cameraError);
    else if (cameraBusy || hasCamera) setDeviceIssue('');
  }, [cameraError, cameraBusy, hasCamera]);
  const guideTitle =
    speakingTopic?.title ||
    (topic
      ? practiceMode?.id === 'free'
        ? 'Coaching practice'
        : practiceMode?.name || 'Coaching practice'
      : practiceMode?.name || 'Free practice');
  const guidePrompt = speakingTopic?.title
    ? 'Use this topic as your starting point. Speak in your own words.'
    : topic || practiceMode?.prompt || 'Choose any topic that matters to you.';
  const stageIndex = inReview || phase === 'processing' ? 2 : isLive ? 1 : 0;
  const showDevices = ['idle', 'ready'].includes(phase);
  const showCameraAction = ['idle', 'ready'].includes(phase);
  const saveDisabled = (!videoBlob && !audioUrl) || !status?.connected || saving;

  useEffect(() => {
    setFullscreenSupported(
      Boolean(document.fullscreenEnabled && previewRef.current?.requestFullscreen),
    );
    const onChange = () => setFullscreen(document.fullscreenElement === previewRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    if (!showDevices) setDevicesOpen(false);
  }, [showDevices]);

  const toggleFullscreen = async () => {
    if (!fullscreenSupported || !previewRef.current) return;
    try {
      setFullscreenError('');
      if (document.fullscreenElement === previewRef.current) await document.exitFullscreen();
      else await previewRef.current.requestFullscreen();
    } catch {
      setFullscreenError('Fullscreen is unavailable in this browser or window.');
    }
  };

  return (
    <section
      id="studio"
      className="studio-workspace studio-premium w-full ui-reveal"
      aria-labelledby="studio-page-title"
    >
      <h1 id="studio-page-title" className="sr-only">
        Video Studio
      </h1>

      {status && !status.oauthConfigured && (
        <div className="alert alert-warning studio-inline-alert" role="alert">
          <ShieldCheck size={19} />
          <span>
            Google Drive saving is unavailable until Google OAuth is configured. You can still
            prepare and record locally.
          </span>
        </div>
      )}

      <div
        className={'studio-workspace-grid' + (guideOpen ? '' : ' is-guide-closed')}
        data-guide-open={guideOpen}
      >
        <div className="studio-capture-column">
          <div className="studio-preview-shell">
            <div className="studio-preview-topline">
              <span className="studio-preview-label">
                <Video size={14} /> Camera preview
              </span>
              <span className="studio-preview-local">
                {inReview
                  ? 'LOCAL RECORDING · NOT YET SAVED'
                  : phase === 'ready'
                    ? 'CAMERA CONNECTED'
                    : isLive
                      ? 'RECORDING IN PROGRESS'
                      : phase === 'processing'
                        ? 'FINALIZING SESSION'
                        : 'PRIVATE PREVIEW'}
              </span>
              {!guideOpen && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs studio-guide-reopen"
                  ref={guideReopenRef}
                  onClick={() => changeGuide(true)}
                  aria-controls="studio-session-guide"
                  aria-expanded={false}
                  aria-label="Show session guide"
                >
                  <PanelRightOpen size={15} aria-hidden="true" />
                  <span>Session guide</span>
                </button>
              )}
            </div>

            <div
              ref={previewRef}
              className={
                'studio-preview relative mx-auto flex w-full items-center justify-center overflow-hidden' +
                (isLive ? ' is-recording' : '')
              }
              aria-label="Video Studio preview"
            >
              {inReview && exportKind === 'audio' && audioUrl ? (
                <div className="studio-preview-message studio-audio-review">
                  <Headphones size={29} aria-hidden="true" />
                  <h2>Your audio is ready to review</h2>
                  <p>Listen before saving to your private Google Drive.</p>
                  <audio src={audioUrl} controls preload="metadata" className="w-full" />
                </div>
              ) : inReview && videoBlob && videoUrl ? (
                <video
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="studio-playback-video h-full w-full"
                  aria-label="Review your recorded video"
                />
              ) : phase === 'processing' ? (
                <motion.div
                  className="studio-preview-message"
                  role="status"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.22 }}
                >
                  <span className="loading loading-spinner loading-lg text-primary" />
                  <h2>Finalizing your recording</h2>
                  <p>Preparing your local video for review. Do not close this page.</p>
                </motion.div>
              ) : hasCamera ? (
                <video
                  ref={player}
                  autoPlay
                  muted
                  playsInline
                  className="studio-camera-video h-full w-full scale-x-[-1] object-contain"
                  aria-label="Live camera preview"
                />
              ) : (
                <motion.div
                  className="studio-preview-message studio-camera-off"
                  initial={reduced ? false : { opacity: 0, y: 9 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduced ? 0 : 0.25 }}
                >
                  <div className="studio-camera-icon" aria-hidden="true">
                    <VideoOff size={31} strokeWidth={1.5} />
                    <span>
                      <Mic2 size={15} />
                    </span>
                  </div>
                  <span className="studio-preview-overline">
                    {cameraBusy ? 'CONNECTING DEVICES' : 'YOUR CAMERA IS OFF'}
                  </span>
                  <h2>
                    {cameraBusy
                      ? 'Preparing your studio…'
                      : deviceIssue
                        ? 'Camera connection needs attention'
                        : 'Ready when you are.'}
                  </h2>
                  <p>
                    {cameraBusy
                      ? 'Allow camera and microphone access when your browser asks.'
                      : deviceIssue ||
                        'Enable your camera and microphone to start a private five-minute practice.'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary studio-enable-camera"
                    onClick={openCamera}
                    disabled={cameraBusy || saving}
                  >
                    {cameraBusy ? (
                      <span className="loading loading-spinner loading-sm" />
                    ) : (
                      <Camera size={17} />
                    )}
                    {cameraBusy
                      ? 'Connecting…'
                      : deviceIssue
                        ? 'Try camera again'
                        : 'Enable camera'}
                  </button>
                  {!cameraBusy && (
                    <span className="studio-preview-privacy">
                      <ShieldCheck size={13} /> Nothing is uploaded until you choose to save.
                    </span>
                  )}
                </motion.div>
              )}
              {isLive && (
                <div
                  className="studio-live-overlay"
                  role="status"
                  aria-label={'Recording ' + clock(seconds) + ' of ' + clock(duration)}
                >
                  <span className="studio-live-indicator">
                    <span className="studio-live-dot" /> LIVE
                  </span>
                  <span className="studio-live-time">
                    {clock(seconds)} <span>/ {clock(duration)}</span>
                  </span>
                </div>
              )}
              {inReview && (
                <span className="studio-local-overlay">
                  <CircleDot size={12} /> Local preview · not uploaded
                </span>
              )}
              {fullscreen && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm studio-fullscreen-exit"
                  onClick={toggleFullscreen}
                  aria-label="Exit fullscreen"
                >
                  <Minimize2 size={17} /> Exit fullscreen
                </button>
              )}
            </div>

            <div
              className="studio-record-progress"
              role="progressbar"
              aria-label="Session duration"
              aria-valuemin={0}
              aria-valuemax={duration}
              aria-valuenow={Math.min(seconds, duration)}
            >
              <motion.span
                animate={{ width: Math.min(100, (seconds / Math.max(duration, 1)) * 100) + '%' }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              />
            </div>
          </div>

          <div className="studio-capture-dock" aria-label="Recording controls">
            <div className="studio-dock-left">
              {showCameraAction && (
                <button
                  type="button"
                  className="btn btn-outline studio-dock-camera"
                  onClick={phase === 'ready' ? release : openCamera}
                  disabled={busy}
                  aria-label={
                    phase === 'ready'
                      ? 'Disable camera and microphone'
                      : 'Enable camera and microphone'
                  }
                >
                  {cameraBusy ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : phase === 'ready' ? (
                    <VideoOff size={17} />
                  ) : (
                    <Video size={17} />
                  )}
                  <span>
                    {cameraBusy ? 'Connecting' : phase === 'ready' ? 'Camera on' : 'Camera off'}
                  </span>
                </button>
              )}
              <div
                ref={meterRef}
                className={'studio-mic-meter' + (hasLevel ? ' is-active' : '')}
                aria-label={hasMic ? 'Microphone connected' : 'Microphone off'}
              >
                <Mic2 size={16} aria-hidden="true" />
                <span className="studio-mic-meter-label">
                  {hasMic ? 'Mic connected' : 'Mic off'}
                </span>
                <span className="studio-mic-meter-track" aria-hidden="true">
                  <i />
                </span>
              </div>
            </div>

            <div className="studio-dock-main">
              {['idle', 'ready'].includes(phase) && (
                <button
                  type="button"
                  className="btn btn-primary studio-record-main"
                  aria-label="Start recording"
                  onClick={start}
                  disabled={phase !== 'ready' || cameraBusy || saving}
                >
                  <span className="studio-record-dot" aria-hidden="true" />
                  Start recording
                </button>
              )}
              {isLive && (
                <button
                  type="button"
                  className="btn btn-error studio-record-main studio-stop-button"
                  aria-label="Stop recording"
                  onClick={finish}
                >
                  <Square size={15} fill="currentColor" aria-hidden="true" /> Stop recording
                </button>
              )}
              {phase === 'processing' && (
                <span role="status" className="studio-processing-label">
                  <span className="loading loading-spinner loading-sm" /> Finalizing…
                </span>
              )}
              {inReview && (
                <div className="studio-review-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={retake}
                    disabled={saving}
                  >
                    <RotateCcw size={15} /> Retake
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={edit}
                    disabled={!videoBlob || exportKind === 'audio' || saving}
                  >
                    <Pencil size={15} /> Edit video
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={saveDisabled}
                    onClick={save}
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <CloudUpload size={16} />
                    )}
                    {saving
                      ? 'Uploading…'
                      : exportKind === 'audio'
                        ? 'Save audio to Drive'
                        : 'Save to Google Drive'}
                  </button>
                </div>
              )}
            </div>

            <div className="studio-dock-right">
              {showDevices && (
                <button
                  type="button"
                  className={'btn btn-ghost studio-dock-settings' + (devicesOpen ? ' is-open' : '')}
                  onClick={() => setDevicesOpen((old) => !old)}
                  aria-expanded={devicesOpen}
                  aria-controls="studio-device-panel"
                  disabled={cameraBusy}
                >
                  <Settings2 size={17} /> <span>Devices</span>
                </button>
              )}
              <button
                type="button"
                ref={consentButtonRef}
                className={
                  'btn btn-ghost studio-dock-consent' +
                  (consentOpen ? ' is-open' : '') +
                  (aiConsent ? ' is-enabled' : '')
                }
                aria-label="AI feedback options"
                aria-describedby="studio-ai-feedback-state"
                aria-expanded={consentOpen}
                aria-controls="studio-consent-panel"
                disabled={saving}
                onClick={() => setConsentOpen((open) => !open)}
                title="Optional AI transcription and feedback"
              >
                <ShieldCheck size={17} aria-hidden="true" />
                <span>AI feedback</span>
                {aiConsent && (
                  <span className="studio-consent-on" aria-label="Enabled">
                    On
                  </span>
                )}
              </button>
              <span id="studio-ai-feedback-state" className="sr-only">
                AI feedback {aiConsent ? 'enabled' : 'disabled'}
              </span>
              {fullscreenSupported && (
                <button
                  type="button"
                  className="btn btn-ghost studio-dock-fullscreen"
                  onClick={toggleFullscreen}
                  disabled={!hasCamera && !inReview}
                  aria-label={fullscreen ? 'Exit fullscreen' : 'Expand preview to fullscreen'}
                  title={fullscreen ? 'Exit fullscreen' : 'Fullscreen preview'}
                >
                  {fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                </button>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {showDevices && devicesOpen && (
              <motion.div
                id="studio-device-panel"
                className="studio-device-panel"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduced ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: reduced ? 0 : 0.23 }}
              >
                <div className="studio-device-intro">
                  <Settings2 size={17} />
                  <div>
                    <strong>Recording devices</strong>
                    <span>Choose your camera and microphone, then apply any changes.</span>
                  </div>
                </div>
                <div className="studio-device-fields">
                  <div className="studio-device-field">
                    <label>Camera input</label>
                    <DaisyDropdown
                      label="Camera device"
                      value={cameraId}
                      disabled={cameraBusy}
                      onChange={setCameraId}
                      options={[
                        { value: '', label: 'Default camera' },
                        ...cameras.map((d, i) => ({
                          value: d.deviceId,
                          label: d.label || 'Camera ' + (i + 1),
                        })),
                      ]}
                    />
                  </div>
                  <div className="studio-device-field">
                    <label>Microphone input</label>
                    <DaisyDropdown
                      label="Microphone device"
                      value={micId}
                      disabled={cameraBusy}
                      onChange={setMicId}
                      options={[
                        { value: '', label: 'Default microphone' },
                        ...mics.map((d, i) => ({
                          value: d.deviceId,
                          label: d.label || 'Microphone ' + (i + 1),
                        })),
                      ]}
                    />
                  </div>
                  {phase === 'ready' && (
                    <button
                      type="button"
                      className="btn btn-outline studio-apply-devices"
                      onClick={openCamera}
                      disabled={cameraBusy}
                    >
                      <RefreshCw size={15} /> Apply devices
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {consentOpen && (
              <motion.div
                id="studio-consent-panel"
                className="studio-consent-panel"
                role="group"
                aria-label="AI feedback preferences"
                initial={reduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <label className="studio-consent-choice">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary checkbox-sm"
                    checked={aiConsent}
                    onChange={(event) => setAiConsent(event.target.checked)}
                    disabled={saving}
                  />
                  <span>
                    <strong>Allow AI transcription and feedback</strong>
                    <small>
                      Off by default. Audio is shared with the configured AI provider only if you
                      enable this option and choose to save the session.
                    </small>
                  </span>
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm studio-consent-close"
                  onClick={() => {
                    setConsentOpen(false);
                    consentButtonRef.current?.focus();
                  }}
                  aria-label="Close AI feedback preferences"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {fullscreenError && (
            <p className="studio-inline-message text-warning" role="alert">
              <CircleAlert size={15} /> {fullscreenError}
            </p>
          )}
          {inReview && uploadFailure && (
            <DriveUploadNotice
              issue={uploadFailure}
              localUrl={exportKind === 'audio' ? audioUrl : videoUrl}
              kind={exportKind}
              onRetry={save}
              disabled={saving}
            />
          )}
          {inReview && !status?.connected && (
            <div className="alert alert-info studio-inline-alert" role="status">
              <ShieldCheck size={17} />
              <span>
                Sign in with an approved Google account to save this local recording to Drive. You
                can still review or retake it.
              </span>
            </div>
          )}
          {inReview && !uploadFailure && status?.connected && (
            <div className="studio-local-note">
              <ShieldCheck size={14} /> Your session is still stored locally. Review it, then choose
              Save to Google Drive.
            </div>
          )}
        </div>

        <AnimatePresence initial={false} mode="popLayout">
          {guideOpen && (
            <motion.aside
              key="studio-guide"
              id="studio-session-guide"
              className="studio-session-guide"
              aria-label="Practice session guide"
              initial={reduced ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
              transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
            >
              <div className="studio-guide-heading">
                <span className="studio-guide-icon">
                  <Lightbulb size={18} />
                </span>
                <div>
                  <span className="studio-overline">SESSION GUIDE</span>
                  <h2>Your speaking focus</h2>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-square studio-guide-close"
                  onClick={() => changeGuide(false)}
                  aria-label="Close session guide"
                  title="Close session guide"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
              <div className="studio-guide-topic">
                <span className="studio-guide-eyebrow">
                  {speakingTopic
                    ? 'SELECTED SPEAKING TOPIC'
                    : topic || practiceMode?.id !== 'free'
                      ? 'COACHING EXERCISE'
                      : 'FREE PRACTICE'}
                </span>
                <h3>{guideTitle}</h3>
                <p>{guidePrompt}</p>
              </div>
              <div className="studio-guide-duration">
                <Clock3 size={16} />
                <span>Practice target</span>
                <strong>{clock(duration)}</strong>
              </div>
              <div className="studio-guide-divider" />
              <div className="studio-guide-steps-heading">YOUR PRACTICE FLOW</div>
              <ol className="studio-guide-steps">
                {guideStages.map(({ title, subtitle, icon: Icon }, index) => (
                  <li
                    key={title}
                    className={
                      'studio-guide-step' +
                      (stageIndex === index ? ' is-current' : '') +
                      (stageIndex > index ? ' is-complete' : '')
                    }
                  >
                    <span className="studio-guide-step-icon">
                      {stageIndex > index ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                    </span>
                    <span>
                      <strong>{title}</strong>
                      <small>{subtitle}</small>
                    </span>
                    {stageIndex === index && (
                      <ChevronRight size={15} className="studio-guide-step-pointer" />
                    )}
                  </li>
                ))}
              </ol>
              <div className="studio-guide-tip">
                <AudioLines size={15} />
                <p>
                  Focus on one improvement at a time. Small, deliberate repetitions build
                  confidence.
                </p>
              </div>
              <div className="studio-guide-privacy">
                <ShieldCheck size={15} />
                <span>Private by design · Save only when ready</span>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
