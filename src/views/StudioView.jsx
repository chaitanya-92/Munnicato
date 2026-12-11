import {VocalProfile,VocalPeakMeter,VocalExport} from '../components/ui/VocalCaptureControls.jsx';
import {StudioHeader,StudioColumn,StudioPreviewCard,StudioPreviewHeader,StudioProgress,studioPreviewMotion} from '../components/ui/RecordingStudioLayout.jsx';
import {StudioTopicPrompt,StudioRecordControls} from '../components/ui/StudioPracticeControls.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import UploadProgress from '../components/ui/UploadProgress.jsx';
import '../styles/studio-clear-flow.css';
import VideoPlayer from '../components/ui/VideoPlayer.jsx';
import ConsentField from '../components/ui/ConsentField.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  CircleAlert,
  CircleDot,
  Headphones,
  Mic2,
  Minimize2,
  ShieldCheck,
  Video,
  VideoOff,
} from 'lucide-react';
import StudioFloatingControlPanel from '../components/StudioFloatingControlPanel.jsx';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import { clock } from '../lib/format.js';

import useMicrophoneLevel from '../hooks/useMicrophoneLevel.js';
import StudioCaptureDock from '../features/studio/StudioCaptureDock.jsx';

export default function StudioView({
  status,
  topic,
  speakingTopic,
  onTopicChange,
  cameraBusy,
  cameraError = '',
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
  mics,audioProfile='speech',setAudioProfile,audioBlob,setDuration,
}) {
  const reduced = useReducedMotion();
  const previewRef = useRef(null);
  const meterRef = useRef(null);
  const consentButtonRef = useRef(null);
  const devicesButtonRef = useRef(null);
  // Only one anchored Studio preference surface may be open at any time.
  const [panelKind, setPanelKind] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const [deviceIssue, setDeviceIssue] = useState('');
  const [readyStream,setReadyStream]=useState(null);
  const previewReady=Boolean(stream && readyStream===stream);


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
  const showDevices = ['idle', 'ready'].includes(phase);
  const showCameraAction = phase==='ready';
  const saveDisabled = audioProfile!=='speech'||(!videoBlob && !audioUrl) || !status?.connected || status?.aiConfigured===false || !aiConsent || saving;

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
      className="studio-workspace studio-premium studio-clear-flow muni-recording-studio w-full" data-phase={phase}
      aria-labelledby="studio-page-title"
    >
      <StudioHeader id="studio-page-title" title="Video Recorder" duration={duration} description={inReview?'Review your recording before saving.':isLive?'You can stop whenever you are ready.':phase==='processing'?'Preparing your recording.':audioProfile==='speech'?'A private speaking session.':'Record singing with video and export the vocal track.'}/>

      {status && !status.oauthConfigured && (
        <div className="alert alert-warning studio-inline-alert" role="alert">
          <ShieldCheck size={19} />
          <span>
            Google Drive saving is unavailable until Google OAuth is configured. You can still
            prepare and record locally.
          </span>
        </div>
      )}

      <StudioColumn className="studio-workspace-grid is-guide-closed" data-guide-open={false}>
        <div className="studio-capture-column">
          <StudioTopicPrompt topic={speakingTopic} assignedPrompt={topic} onTopicChange={onTopicChange} locked={busy||isLive||inReview}/>
          <VocalProfile value={audioProfile} onChange={setAudioProfile} disabled={busy||isLive||inReview} stream={stream} duration={duration} onDurationChange={setDuration}/>
          <StudioPreviewCard className="studio-preview-shell">
            <StudioPreviewHeader icon={Video} label={inReview?'Recorded video':isLive?'Live recording':'Camera preview'} live={isLive} status={inReview?'Local recording · not yet saved':phase==='ready'?'Camera connected':isLive?'Recording in progress':phase==='processing'?'Finalizing session':'Private preview'}/>
            {!inReview&&<StudioRecordControls kind="video" phase={phase} canStart={phase==='ready'&&previewReady&&hasMic&&!busy} onStart={start} onStop={finish} hint={phase==='idle'?'Enable camera first':phase==='ready'&&!previewReady?'Preparing camera…':phase==='ready'&&!hasMic?'Connect a microphone':phase==='recording'?'Recording live':phase==='processing'?'Finalizing…':'Ready to record'}/> }

            <div
              ref={previewRef}
              className={
                'muni-studio-surface studio-preview relative mx-auto flex w-full items-center justify-center overflow-hidden' +
                (isLive ? ' is-recording' : '') +
                (!hasCamera && !inReview && phase !== 'processing' ? ' is-camera-off' : '')
              }
              aria-label="Video Recorder preview"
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
                  {...studioPreviewMotion(reduced)}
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

            <StudioProgress value={seconds} max={duration}/><VocalPeakMeter stream={stream} active={hasCamera&&audioProfile!=='speech'&&!inReview}/>
          </StudioPreviewCard>

          {inReview&&audioProfile!=='speech'&&!saving&&<><p className="studio-local-note">Singing take · local download only. Download your video and/or vocal track before leaving.</p><VocalExport blob={audioBlob}/></>}
          {inReview && audioProfile==='speech' && status?.connected && (
            <div className="studio-transcript-option">
              <ConsentField className="studio-transcript-consent" checked={aiConsent && status.aiConfigured !== false} onChange={setAiConsent} disabled={saving || status.aiConfigured === false} title="I agree to required transcription" description={status.aiConfigured === false ? 'Transcription is unavailable. You can download your local recording, but saving to the library requires transcription.' : 'Saving sends audio to the configured speech provider (Groq or OpenAI) for transcription and text-based coaching. The transcript is stored in your private practice history; the original stays in your Google Drive.'} />
            </div>
          )}
          {inReview && !saving && (exportKind==='audio'?audioUrl:videoUrl) && <a className="btn btn-ghost btn-sm" href={exportKind==='audio'?audioUrl:videoUrl} download={exportKind==='audio'?'munnicato-audio':'munnicato-recording.'+(videoBlob?.type.includes('mp4')?'mp4':'webm')}>Download local backup</a>}
          {inReview && saving && <UploadProgress state={uploadStatus}/>}
          <StudioCaptureDock
            {...{
              localOnly:audioProfile!=='speech',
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
          {inReview && audioProfile==='speech' && !status?.connected && (
            <div className="alert alert-info studio-inline-alert" role="status">
              <ShieldCheck size={17} />
              <span>
                Sign in with an approved Google account to save this local recording to Drive. You
                can still review or retake it.
              </span>
            </div>
          )}
          {inReview && audioProfile==='speech' && !saving && !uploadFailure && status?.connected && (
            <div className="studio-local-note">
              <ShieldCheck size={14} /> Your session is still stored locally. Review it, then choose
              Save to Google Drive.
            </div>
          )}
        </div>

      </StudioColumn>
    </section>
  );
}
