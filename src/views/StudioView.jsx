import AsyncButton from '../components/ui/AsyncButton.jsx';
import UploadProgress from '../components/ui/UploadProgress.jsx';
import '../styles/studio-clear-flow.css';
import VideoPlayer from '../components/ui/VideoPlayer.jsx';
import ConsentField from '../components/ui/ConsentField.jsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  CircleAlert,
  CircleDot,
  Headphones,
  Mic2,
  Minimize2,
  PanelRightOpen,
  RefreshCw,
  ShieldCheck,
  Video,
  VideoOff,
} from 'lucide-react';
import StudioFloatingControlPanel from '../components/StudioFloatingControlPanel.jsx';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import { clock } from '../lib/format.js';

import useMicrophoneLevel from '../hooks/useMicrophoneLevel.js';
import StudioSessionGuide from '../features/studio/StudioSessionGuide.jsx';
import StudioCaptureDock from '../features/studio/StudioCaptureDock.jsx';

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
  uploadStatus,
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
  onChooseQuestion,
}) {
  const reduced = useReducedMotion();
  const previewRef = useRef(null);
  const meterRef = useRef(null);
  const guideReopenRef = useRef(null);
  const consentButtonRef = useRef(null);
  const devicesButtonRef = useRef(null);
  const restoreGuideFocusRef = useRef(false);
  // Only one anchored Studio preference surface may be open at any time.
  const [panelKind, setPanelKind] = useState(null);
  // Closing the guide is a layout preference, not a change to practice/recording state.
  // Session storage retains it when navigating away and returning during this browser session.
  const [guideOpen, setGuideOpen] = useState(() => {
    try {
      const saved=window.sessionStorage.getItem('munnicato-studio-guide');
      return saved ? saved==='open' : window.innerWidth>=1024;
    } catch {
      return true;
    }
  });
  const changeGuide = useCallback((open) => {
    if (!open) restoreGuideFocusRef.current = true;
    setGuideOpen(open);
    try {
      window.sessionStorage.setItem('munnicato-studio-guide', open ? 'open' : 'closed');
    } catch {
      /* Browsers with storage restrictions still allow in-memory dismissal. */
    }
  }, []);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const [deviceIssue, setDeviceIssue] = useState('');
  const [readyStream,setReadyStream]=useState(null);
  const previewReady=Boolean(stream && readyStream===stream);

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
  const guideVisible=guideOpen&&!inReview&&phase!=='processing';
  const showCameraAction = phase==='ready';
  const saveDisabled = (!videoBlob && !audioUrl) || !status?.connected || status?.aiConfigured===false || !aiConsent || saving;

  useEffect(() => {
    setFullscreenSupported(
      Boolean(document.fullscreenEnabled && previewRef.current?.requestFullscreen),
    );
    const onChange = () => setFullscreen(document.fullscreenElement === previewRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    // Close when capture or upload *begins*. An intentional AI preference
    // opened later during recording remains available for the save decision.
    if (isLive || phase === 'processing' || inReview || saving) setPanelKind(null);
  }, [isLive, phase, inReview, saving]);
  useEffect(() => {
    if (!showDevices) setPanelKind((old) => (old === 'devices' ? null : old));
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
      className="studio-workspace studio-premium studio-clear-flow w-full" data-phase={phase}
      aria-labelledby="studio-page-title"
    >
      <header className="studio-flow-heading"><div><h1 id="studio-page-title">Video Studio</h1><p>{inReview?'Review your recording before saving.':isLive?'Speak naturally. You can stop whenever you are ready.':phase==='processing'?'Preparing your recording.':'A private five-minute speaking session.'}</p></div><span className="studio-flow-duration">{clock(duration)} target</span></header>
      <div className="studio-flow-steps" aria-label="Recording progress">{['Prepare','Record','Review & save'].map((label,i)=><span key={label} aria-current={stageIndex===i?'step':undefined} className={stageIndex===i?'is-current':stageIndex>i?'is-complete':''}><i>{i+1}</i>{label}</span>)}</div>
      {!inReview&&phase!=='processing'&&<div className="studio-flow-focus"><div><span>Speaking focus</span><strong>{guideTitle}</strong><p>{guidePrompt}</p></div>{!guideOpen&&<button type="button" className="btn btn-outline btn-sm" ref={guideReopenRef} onClick={()=>changeGuide(true)} aria-label="Show session guide" aria-expanded={false}>Session guide</button>}</div>}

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
        className={'studio-workspace-grid' + (guideVisible ? '' : ' is-guide-closed')}
        data-guide-open={guideVisible}
      >
        <div className="studio-capture-column">
          <div className="studio-preview-shell">
            <div className="studio-preview-topline">
              <span className="studio-preview-label">
                <Video size={14} /> {inReview?'Recorded video':isLive?'Live recording':'Camera preview'}
              </span>
              <span className={'studio-preview-local' + (isLive ? ' is-live' : '')}>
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

            </div>

            <div
              ref={previewRef}
              className={
                'studio-preview relative mx-auto flex w-full items-center justify-center overflow-hidden' +
                (isLive ? ' is-recording' : '') +
                (!hasCamera && !inReview && phase !== 'processing' ? ' is-camera-off' : '')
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
                <VideoPlayer
                  src={videoUrl}
                  durationHint={seconds}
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
                  onLoadedData={()=>setReadyStream(stream)}
                  onCanPlay={()=>setReadyStream(stream)}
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
                  <AsyncButton className="btn btn-primary studio-enable-camera" onClick={openCamera} pending={cameraBusy} pendingLabel="Connecting…" disabled={saving} icon={Camera} iconSize={17}>{deviceIssue?'Try camera again':'Enable camera'}</AsyncButton>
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
                  <CircleDot size={12} /> {saving?'Saving recording…':'Local preview'}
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

          {inReview && status?.connected && (
            <div className="studio-transcript-option">
              <ConsentField className="studio-transcript-consent" checked={aiConsent && status.aiConfigured !== false} onChange={setAiConsent} disabled={saving || status.aiConfigured === false} title="I agree to required transcription" description={status.aiConfigured === false ? 'Transcription is unavailable. You can download your local recording, but saving to the library requires transcription.' : 'Saving sends audio to the configured speech provider (Groq or OpenAI) for transcription and text-based coaching. The transcript is stored in your private practice history; the original stays in your Google Drive.'} />
            </div>
          )}
          {inReview && !saving && (exportKind==='audio'?audioUrl:videoUrl) && <a className="btn btn-ghost btn-sm" href={exportKind==='audio'?audioUrl:videoUrl} download={exportKind==='audio'?'munnicato-audio':'munnicato-recording.'+(videoBlob?.type.includes('mp4')?'mp4':'webm')}>Download local backup</a>}
          {inReview && saving && <UploadProgress state={uploadStatus}/>}
          <StudioCaptureDock
            {...{
              showCameraAction,
              phase,
              previewReady,
              release,
              openCamera,
              busy,
              cameraBusy,
              meterRef,
              hasLevel,
              hasMic,
              start,
              saving,
              uploadStatus,
              isLive,
              finish,
              inReview,
              retake,
              edit,
              videoBlob,
              exportKind,
              saveDisabled,
              save,
              showDevices,
              devicesButtonRef,
              panelKind,
              setPanelKind,
              consentButtonRef,
              aiConsent,
              fullscreenSupported,
              toggleFullscreen,
              hasCamera,
              fullscreen,
            }}
          />

          <StudioFloatingControlPanel
            kind={panelKind}
            deviceTriggerRef={devicesButtonRef}
            aiTriggerRef={consentButtonRef}
            onClose={() => setPanelKind(null)}
            onChangeKind={setPanelKind}
            cameraId={cameraId}
            setCameraId={setCameraId}
            cameras={cameras}
            micId={micId}
            setMicId={setMicId}
            mics={mics}
            cameraBusy={cameraBusy}
            phase={phase}
            onApplyDevices={openCamera}
            aiConsent={aiConsent}
            setAiConsent={setAiConsent}
            saving={saving}
            aiConfigured={status?.aiConfigured}
          />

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
              disabled={saving || !aiConsent || status?.aiConfigured===false}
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
          {inReview && !saving && !uploadFailure && status?.connected && (
            <div className="studio-local-note">
              <ShieldCheck size={14} /> Your session is still stored locally. Review it, then choose
              Save to Google Drive.
            </div>
          )}
        </div>

        <StudioSessionGuide
          guideOpen={guideVisible}
          reduced={reduced}
          changeGuide={changeGuide}
          speakingTopic={speakingTopic}
          topic={topic}
          practiceMode={practiceMode}
          guideTitle={guideTitle}
          guidePrompt={guidePrompt}
          duration={duration}
          stageIndex={stageIndex}
          onChooseQuestion={onChooseQuestion}
        />
      </div>
    </section>
  );
}
