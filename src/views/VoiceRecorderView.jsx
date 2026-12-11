import {VocalProfile,VocalPeakMeter,VocalExport} from '../components/ui/VocalCaptureControls.jsx';
import {StudioTopicPrompt,StudioRecordControls} from '../components/ui/StudioPracticeControls.jsx';
import ConsentField from '../components/ui/ConsentField.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Headphones,
  Mic2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import useVoiceRecorder from '../hooks/useVoiceRecorder.js';
import { uploadViaServer,uploadStatus as uploadLabel } from '../lib/uploadProgress.js';
import UploadProgress from '../components/ui/UploadProgress.jsx';
import { uploadRecordingDirect } from '../lib/directUpload.js';
import { clock } from '../lib/format.js';
import { measureAudioBlob } from '../lib/audioAnalysis.js';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import '../styles/studio-clear-flow.css';
import {StudioHeader,StudioColumn,StudioPreviewCard,StudioPreviewHeader,StudioProgress,studioPreviewMotion} from '../components/ui/RecordingStudioLayout.jsx';
import {
  LiveVoiceWave,
  StatusMark,
  useRecordedPeaks,
  VoiceCapsulePill,
} from '../components/voice/VoiceCapsuleVisual.jsx';

export default function VoiceRecorderView({ connected, aiConfigured, onSaved, onPendingChange, practice, onTopicChange }) {
  const [audioProfile,setAudioProfile]=useState('speech'),[micId,setMicId]=useState(''),[devices,setDevices]=useState([]),[limit,setLimit]=useState(300);
  const { phase, elapsed, audioBlob, previewUrl, error, start, stop, reset, stream, maxSeconds } =
    useVoiceRecorder({audioProfile,micId,maxSeconds:limit});
  useEffect(()=>{let live=true;const load=()=>navigator.mediaDevices?.enumerateDevices?.().then(xs=>{if(live)setDevices(xs.filter(x=>x.kind==='audioinput'));}).catch(()=>{});void load();navigator.mediaDevices?.addEventListener?.('devicechange',load);return()=>{live=false;navigator.mediaDevices?.removeEventListener?.('devicechange',load);};},[stream]);
  const reduced = useReducedMotion();
  const audioRef = useRef(null);
  const mounted = useRef(false);
  const saveLock = useRef(false);
  const [saving, setSaving] = useState(false);
  const [uploadStatus,setUploadStatus] = useState(null);
  const [uploadSucceeded, setUploadSucceeded] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [uploadIssue, setUploadIssue] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState('');
  const { peaks, duration: analyzedDuration, decodeFailed } = useRecordedPeaks(audioBlob);

  const topicTitle = practice?.speakingTopic?.title || '';
  const sessionTitle = topicTitle ? topicTitle.slice(0, 80) : practice?.label || 'Voice recording';
  const sessionPrompt = topicTitle ? '' : practice?.prompt || 'Audio-only speaking practice';
  const recording = phase === 'recording';
  const starting = phase === 'starting';
  const processing = phase === 'processing';
  const review = phase === 'review';
  const busy = processing || saving;
  const duration = mediaDuration || analyzedDuration || elapsed || 0;
  const seekMax = Math.max(duration, 1);
  const workflowStatus = uploadSucceeded
    ? 'success'
    : uploadIssue
      ? 'error'
      : busy
        ? 'processing'
        : 'idle';
  const statusText = uploadSucceeded
    ? 'Saved to Google Drive'
    : saving
      ? uploadLabel(uploadStatus)
      : uploadIssue
        ? 'Upload needs attention'
        : processing
          ? 'Finalizing audio…'
          : recording
            ? 'Recording live'
            : starting
              ? 'Requesting microphone…'
              : review
                ? 'Local recording · not yet saved'
                : 'Ready to record';

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    onPendingChange(['starting', 'recording', 'processing', 'review'].includes(phase) || saving);
  }, [phase, saving, onPendingChange]);

  useEffect(() => () => onPendingChange(false), [onPendingChange]);

  useEffect(() => {
    setIsPlaying(false);
    setPlayhead(0);
    setMediaDuration(0);
    setPlaybackError('');
  }, [previewUrl]);

  const retake = () => {
    if (saving) return;
    audioRef.current?.pause();
    setIsPlaying(false);
    setUploadIssue(null);
    setUploadStatus(null);
    setAiConsent(false);
    setUploadSucceeded(false);
    setPlaybackError('');
    reset();
  };

  const togglePlayback = async () => {
    const player = audioRef.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      setIsPlaying(false);
      return;
    }
    try {
      setPlaybackError('');
      await player.play();
      setIsPlaying(true);
    } catch {
      setPlaybackError('Playback could not start. Try playing again or retake the recording.');
    }
  };

  const seek = (time) => {
    const next = Number(time);
    if (!Number.isFinite(next)) return;
    setPlayhead(next);
    if (audioRef.current && audioRef.current.readyState >= 1) audioRef.current.currentTime = next;
  };

  const save = async () => {
    if (!audioBlob || saving || saveLock.current || audioProfile!=='speech') return;
    if (!connected) {
      setUploadIssue({
        message: 'Sign in with an approved Google account to save voice recordings.',
        action: 'reconnect_google',
      });
      return;
    }

    if(aiConfigured===false||!aiConsent)return;
    saveLock.current = true;
    setSaving(true);
    setUploadStatus({stage:'preparing'});
    setUploadSucceeded(false);
    setUploadIssue(null);
    const isMp4 = audioBlob.type.includes('mp4');
    const form = new FormData();
    form.append('voice', audioBlob, isMp4 ? 'voice.m4a' : 'voice.webm');
    form.append('title', sessionTitle);
    form.append('mode', practice?.mode || 'free');
    form.append('prompt', sessionPrompt);
    if (topicTitle) form.append('topic', topicTitle);
    form.append('duration', String(Math.max(1, elapsed)));
    form.append('aiConsent', String(aiConsent));

    try {
      const measurement = await measureAudioBlob(audioBlob);
      if (measurement) form.append('audioAnalysis', JSON.stringify(measurement));
      const savedRecording = import.meta.env.PROD
        ? await uploadRecordingDirect({
            blob: audioBlob,
            kind: 'audio',
            title: sessionTitle,
            mode: practice?.mode || 'free',
            prompt: sessionPrompt,
            topic: topicTitle,
            duration: Math.max(1, elapsed),
            aiConsent,
            audioAnalysis: measurement,
            onStatus:state=>{if(mounted.current)setUploadStatus(state);},
          })
        : await uploadViaServer(form,{onStatus:state=>{if(mounted.current)setUploadStatus(state);}});
      // The success mark appears only after the actual Drive request resolves.
      // Keep it on screen briefly before the existing app navigation/toast.
      setUploadSucceeded(true);
      if (mounted.current) {
        setAiConsent(false);
        reset();
        onSaved(savedRecording);
      }
    } catch (cause) {
      setUploadStatus(null);
      setUploadIssue({
        message: cause.message || 'Upload failed. Please retry.',
        code: cause.code || null,
        action: cause.action || 'retry',
        helpUrl: cause.helpUrl || null,
      });
    } finally {
      saveLock.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <section className="voice-capsule-page muni-recording-studio w-full" aria-labelledby="voice-studio-title">
      <StudioHeader id="voice-studio-title" title="Voice Recorder" duration={maxSeconds} description={review?'Review your recording before saving.':recording?'Speak naturally. You can stop whenever you are ready.':busy?'Preparing your recording.':audioProfile==='speech'?'A private speaking session.':'Record singing vocals locally, then listen and download.'}/>
      <StudioColumn>
      <StudioTopicPrompt topic={practice?.speakingTopic} assignedPrompt={practice?.prompt||''} onTopicChange={onTopicChange} locked={phase!=='idle'||saving}/>
      <VocalProfile value={audioProfile} onChange={setAudioProfile} disabled={phase!=='idle'||saving} stream={stream} deviceId={micId} devices={devices} onDeviceChange={setMicId} duration={limit} onDurationChange={setLimit}/>
      <StudioPreviewCard className="voice-capsule-shell">
        <StudioPreviewHeader icon={Mic2} label={review?'Recorded audio':recording?'Live recording':'Microphone preview'} live={recording} status={busy||uploadIssue||uploadSucceeded?<StatusMark status={workflowStatus} label={statusText}/>:statusText}/>
        {!review&&<StudioRecordControls kind="audio" phase={phase} canStart={phase==='idle'&&!busy} onStart={start} onStop={stop} hint={starting?'Waiting for microphone permission':processing?'Finalizing…':recording?'Recording live':'Ready to record'}/>}
        <div className={"voice-capsule-console"+(review?"":" muni-studio-surface")} data-phase={phase}>
          <AnimatePresence mode="wait" initial={!reduced}>
            {!review ? (
              <motion.div
                key="recorder"
                className="voice-capsule-record-view"
                {...studioPreviewMotion(reduced)}
                exit={reduced ? { opacity: 1 } : { opacity: 0, y: -7 }}
              >
                <div
                  className="voice-capsule-meter"
                  aria-label={
                    recording
                      ? 'Microphone waveform responds to live audio'
                      : 'Microphone waveform inactive'
                  }
                >
                  <LiveVoiceWave stream={stream} active={recording} />
                  <div className="voice-capsule-control-center">
                    <VoiceCapsulePill phase={phase} onStart={start} onStop={stop} />
                  </div>
                </div>
                <div className="voice-capsule-timing">
                  <strong className="voice-capsule-timer" aria-label={'Elapsed ' + clock(elapsed)}>
                    {clock(elapsed)}
                  </strong>
                  <p>
                    {starting
                      ? 'Waiting for microphone permission'
                      : processing
                        ? 'Preparing your local recording'
                        : recording
                          ? 'Recording in progress · maximum ' + clock(maxSeconds)
                          : 'Ready when you are · up to ' + clock(maxSeconds)}
                  </p>
                </div>
                <div className="voice-capsule-actions">
                  {(starting || processing) && (
                    <div className="voice-capsule-progress-label" role="status">
                      <StatusMark
                        status="processing"
                        label={starting ? 'Opening your microphone…' : 'Finalizing your audio…'}
                      />
                    </div>
                  )}
                </div>
                <span className="voice-capsule-privacy"><ShieldCheck size={13} aria-hidden="true"/> Private until you save</span>
              </motion.div>
            ) : (
              <motion.div
                key="review"
                className="voice-capsule-review"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                <div className="voice-capsule-review-heading">
                  <span className="voice-capsule-review-icon">
                    <Headphones size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <span className="voice-capsule-review-eyebrow">LOCAL TAKE READY</span>
                    <h2>Listen before you save.</h2>
                  </div>
                </div>
                <div className="voice-capsule-review-player">
                  <button
                    type="button"
                    className="btn voice-capsule-play"
                    onClick={togglePlayback}
                    aria-label={isPlaying ? 'Pause playback' : 'Play recording'}
                    disabled={!previewUrl}
                  >
                    {isPlaying ? (
                      <Pause size={20} fill="currentColor" aria-hidden="true" />
                    ) : (
                      <Play size={20} fill="currentColor" aria-hidden="true" />
                    )}
                  </button>
                  <div className="voice-capsule-review-track">
                    <div className="voice-capsule-peaks" aria-hidden="true">
                      {peaks?.map((peak, i) => (
                        <span
                          key={i}
                          className={i / peaks.length <= playhead / seekMax ? 'is-passed' : ''}
                          style={{ height: Math.max(2, Math.round(peak * 56)) + 'px' }}
                        />
                      )) || (
                        <div className="voice-capsule-peaks-loading">
                          {decodeFailed
                            ? 'Waveform preview unavailable. Playback still works.'
                            : 'Reading the recorded waveform…'}
                        </div>
                      )}
                    </div>
                    <input
                      aria-label="Seek within the voice recording"
                      type="range"
                      min="0"
                      max={seekMax}
                      step="0.1"
                      value={Math.min(playhead, seekMax)}
                      onChange={(event) => seek(event.target.value)}
                      disabled={!previewUrl}
                      className="voice-capsule-seek"
                    />
                    <div className="voice-capsule-timeline-times">
                      <span>{clock(Math.floor(playhead))}</span>
                      <span>{clock(Math.ceil(duration))}</span>
                    </div>
                  </div>
                  <audio
                    ref={audioRef}
                    src={previewUrl || undefined}
                    preload="metadata"
                    onLoadedMetadata={(event) => {
                      const audioSeconds = event.currentTarget.duration;
                      if (Number.isFinite(audioSeconds)) setMediaDuration(audioSeconds);
                    }}
                    onDurationChange={(event) => {
                      const audioSeconds = event.currentTarget.duration;
                      if (Number.isFinite(audioSeconds)) setMediaDuration(audioSeconds);
                    }}
                    onTimeUpdate={(event) => setPlayhead(event.currentTarget.currentTime)}
                    onEnded={() => setIsPlaying(false)}
                    onPause={() => setIsPlaying(false)}
                    onPlay={() => setIsPlaying(true)}
                  />
                </div>
                {(decodeFailed || playbackError) && (
                  <div className="voice-capsule-fallback" role="status">
                    {playbackError && <p>{playbackError}</p>}
                    <audio
                      src={previewUrl || undefined}
                      controls
                      preload="metadata"
                      aria-label="Browser audio player fallback"
                    />
                  </div>
                )}
                <div className="voice-capsule-local-caption">
                  <ShieldCheck size={15} aria-hidden="true" /> {saving?'Saving your recording privately.':audioProfile==='speech'?'Stored locally until you choose to upload.':'Local take · download before leaving.'}
                </div>
                {audioProfile==='speech'&&<ConsentField className="voice-capsule-consent" checked={aiConsent} onChange={setAiConsent} disabled={saving||uploadSucceeded||aiConfigured===false} title="I agree to required transcription" description={aiConfigured===false?'Transcription is unavailable. Download your local recording instead.':'Saving sends audio to the configured speech provider (Groq or OpenAI) for transcription and text-based coaching. The transcript is stored in your private practice history; the original stays in Google Drive.'}/>}
                {!saving && previewUrl && <a className="btn btn-ghost btn-sm" href={previewUrl} download={'munnicato-voice-recording.'+(audioBlob?.type.includes('mp4')?'m4a':audioBlob?.type.includes('ogg')?'ogg':'webm')}>Download local backup</a>}
                {saving && <UploadProgress state={uploadStatus}/>}
                <div className="voice-capsule-review-actions">
                  <button
                    type="button"
                    className="btn btn-outline voice-capsule-retake"
                    disabled={saving || uploadSucceeded}
                    onClick={retake}
                  >
                    <RotateCcw size={16} aria-hidden="true" /> Retake
                  </button>
                  {audioProfile==='speech'&&<AsyncButton className="btn btn-primary voice-capsule-save" disabled={uploadSucceeded||!connected||!audioBlob||!aiConsent||aiConfigured===false} pending={saving} pendingLabel={uploadLabel(uploadStatus)} icon={uploadSucceeded?CheckCircle2:CloudUpload} iconSize={17} onClick={save}>{uploadSucceeded?'Saved to Google Drive':'Save to Google Drive'}</AsyncButton>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <StudioProgress value={elapsed} max={maxSeconds}/><VocalPeakMeter stream={stream} active={recording&&audioProfile!=='speech'}/>{review&&audioProfile!=='speech'&&!saving&&<VocalExport blob={audioBlob}/>}

        {error && (
          <div role="alert" className="alert alert-error voice-capsule-alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
            {phase === 'idle' && (
              <button className="btn btn-sm btn-outline" type="button" onClick={start}>
                Retry microphone
              </button>
            )}
          </div>
        )}
        {uploadIssue && review && (
          <DriveUploadNotice
            issue={uploadIssue}
            localUrl={previewUrl}
            kind="audio"
            onRetry={save}
            disabled={saving || !connected || !aiConsent || aiConfigured===false}
          />
        )}
        {audioProfile==='speech'&&!connected && (
          <div className="alert voice-capsule-alert voice-capsule-signin">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>
              Sign in with an approved Google account to save recordings to your private Drive. You
              can still record and review locally.
            </span>
          </div>
        )}
      </StudioPreviewCard></StudioColumn>
    </section>
  );
}
