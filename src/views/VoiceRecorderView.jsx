import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  AudioLines,
  Clock3,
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
import { request } from '../lib/api.js';
import { uploadRecordingDirect } from '../lib/directUpload.js';
import { clock } from '../lib/format.js';
import { measureAudioBlob } from '../lib/audioAnalysis.js';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import {
  FadeContent,
  LiveVoiceWave,
  StatusMark,
  useRecordedPeaks,
  VoiceCapsulePill,
} from '../components/voice/VoiceCapsuleVisual.jsx';

export default function VoiceRecorderView({ connected, onSaved, onPendingChange, practice }) {
  const { phase, elapsed, audioBlob, previewUrl, error, start, stop, reset, stream, maxSeconds } =
    useVoiceRecorder();
  const reduced = useReducedMotion();
  const audioRef = useRef(null);
  const mounted = useRef(false);
  const [saving, setSaving] = useState(false);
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
      ? 'Saving to Google Drive…'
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
      setPlaybackError('Playback could not start. Try the browser audio controls instead.');
    }
  };

  const seek = (time) => {
    const next = Number(time);
    if (!Number.isFinite(next)) return;
    setPlayhead(next);
    if (audioRef.current && audioRef.current.readyState >= 1) audioRef.current.currentTime = next;
  };

  const save = async () => {
    if (!audioBlob || saving) return;
    if (!connected) {
      setUploadIssue({
        message: 'Sign in with an approved Google account to save voice recordings.',
        action: 'reconnect_google',
      });
      return;
    }

    setSaving(true);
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
          })
        : await request('/api/recordings', { method: 'POST', body: form });
      // The success mark appears only after the actual Drive request resolves.
      // Keep it on screen briefly before the existing app navigation/toast.
      setSaving(false);
      setUploadSucceeded(true);
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      if (mounted.current) {
        reset();
        onSaved(savedRecording);
      }
    } catch (cause) {
      setUploadIssue({
        message: cause.message || 'Upload failed. Please retry.',
        code: cause.code || null,
        action: cause.action || 'retry',
        helpUrl: cause.helpUrl || null,
      });
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <section className="voice-capsule-page w-full" aria-label="Voice Recorder">
      <FadeContent className="voice-capsule-shell">
        <header className="voice-capsule-header">
          <div className="voice-capsule-header-title">
            <span className="voice-capsule-header-icon">
              <AudioLines size={23} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <p className="voice-capsule-kicker">MUNNICATO / AUDIO STUDIO</p>
              <h1>Voice Capsule Studio</h1>
              <p>A focused space to capture, review and refine your voice.</p>
            </div>
          </div>
          <div className="voice-capsule-header-status">
            <span className={'voice-capsule-status-chip' + (recording ? ' is-live' : '')}>
              {busy || uploadIssue || uploadSucceeded ? (
                <StatusMark status={workflowStatus} label={statusText} />
              ) : (
                <>
                  <span className="voice-capsule-status-dot" aria-hidden="true" />
                  <span>{statusText}</span>
                </>
              )}
            </span>
            <span className="voice-capsule-time-chip">
              <Clock3 size={15} aria-hidden="true" /> Five-minute session
            </span>
          </div>
        </header>

        {topicTitle || practice?.prompt ? (
          <div className="voice-capsule-prompt" role="note">
            <span>{topicTitle ? 'Your five-minute speaking topic:' : 'Practice focus:'}</span>
            <strong>{topicTitle || practice?.prompt}</strong>
          </div>
        ) : null}

        <div className="voice-capsule-console" data-phase={phase}>
          <AnimatePresence mode="wait" initial={false}>
            {!review ? (
              <motion.div
                key="recorder"
                className="voice-capsule-record-view"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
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
                <div
                  className="voice-capsule-progress"
                  role="progressbar"
                  aria-label="Session elapsed"
                  aria-valuenow={Math.min(elapsed, maxSeconds)}
                  aria-valuemin={0}
                  aria-valuemax={maxSeconds}
                >
                  <motion.span
                    animate={{ width: (Math.min(elapsed, maxSeconds) / maxSeconds) * 100 + '%' }}
                    transition={{ duration: reduced ? 0 : 0.2 }}
                  />
                </div>
                <div className="voice-capsule-actions">
                  {phase === 'idle' && (
                    <button
                      type="button"
                      className="btn btn-primary voice-capsule-main-button"
                      onClick={start}
                    >
                      <Mic2 size={18} aria-hidden="true" /> Start voice recording
                    </button>
                  )}
                  {recording && (
                    <button
                      type="button"
                      className="btn btn-error voice-capsule-main-button is-stop"
                      onClick={stop}
                    >
                      <Square size={16} fill="currentColor" aria-hidden="true" /> Stop recording
                    </button>
                  )}
                  {(starting || processing) && (
                    <div className="voice-capsule-progress-label" role="status">
                      <StatusMark
                        status="processing"
                        label={starting ? 'Opening your microphone…' : 'Finalizing your audio…'}
                      />
                    </div>
                  )}
                </div>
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
                  <ShieldCheck size={15} aria-hidden="true" /> Stored locally until you choose to
                  upload.
                </div>
                <div className="voice-capsule-review-actions">
                  <button
                    type="button"
                    className="btn btn-outline voice-capsule-retake"
                    disabled={saving || uploadSucceeded}
                    onClick={retake}
                  >
                    <RotateCcw size={16} aria-hidden="true" /> Retake
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary voice-capsule-save"
                    disabled={saving || uploadSucceeded || !connected || !audioBlob}
                    onClick={save}
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : uploadSucceeded ? (
                      <CheckCircle2 size={17} aria-hidden="true" />
                    ) : (
                      <CloudUpload size={17} aria-hidden="true" />
                    )}
                    {uploadSucceeded
                      ? 'Saved to Google Drive'
                      : saving
                        ? 'Uploading…'
                        : 'Save to Google Drive'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="voice-capsule-footer">
          <label className="voice-capsule-consent">
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-sm"
              checked={aiConsent}
              onChange={(event) => setAiConsent(event.target.checked)}
            />
            <span>
              <strong>Optional AI transcription & feedback</strong>
              <small>Allow audio analysis when you save this recording.</small>
            </span>
          </label>
          <span className="voice-capsule-privacy">
            <ShieldCheck size={15} aria-hidden="true" /> Private until you save
          </span>
        </footer>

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
            disabled={saving || !connected}
          />
        )}
        {!connected && (
          <div className="alert voice-capsule-alert voice-capsule-signin">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>
              Sign in with an approved Google account to save recordings to your private Drive. You
              can still record and review locally.
            </span>
          </div>
        )}
      </FadeContent>
    </section>
  );
}
