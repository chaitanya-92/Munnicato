import React from 'react';
import { useEffect, useState } from 'react';
import { CloudUpload, Mic, RotateCcw, Square, AudioLines, ShieldCheck } from 'lucide-react';
import useVoiceRecorder from '../hooks/useVoiceRecorder.js';
import { request } from '../lib/api.js';
import { uploadRecordingDirect } from '../lib/directUpload.js';
import { clock } from '../lib/format.js';
import { measureAudioBlob } from '../lib/audioAnalysis.js';
import RecorderStatus from '../components/RecorderStatus.jsx';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';

export default function VoiceRecorderView({ connected, onSaved, onPendingChange, practice }) {
  const { phase, elapsed, audioBlob, previewUrl, error, start, stop, reset } = useVoiceRecorder();
  const [saving, setSaving] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [uploadIssue, setUploadIssue] = useState(null);
  const topicTitle = practice?.speakingTopic?.title || '';
  const sessionTitle = topicTitle ? topicTitle.slice(0, 80) : practice?.label || 'Voice recording';
  const sessionPrompt = topicTitle ? '' : practice?.prompt || 'Audio-only speaking practice';

  useEffect(() => {
    onPendingChange(['starting', 'recording', 'processing', 'review'].includes(phase) || saving);
  }, [phase, saving, onPendingChange]);

  useEffect(() => () => onPendingChange(false), [onPendingChange]);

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
      const recording = import.meta.env.PROD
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
      reset();
      onSaved(recording);
    } catch (cause) {
      setUploadIssue({
        message: cause.message || 'Upload failed. Please retry.',
        code: cause.code || null,
        action: cause.action || 'retry',
        helpUrl: cause.helpUrl || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto pt-5 md:pt-8" aria-label="Voice Recorder">
      <div className="card bg-base-100 border border-base-300 p-5 md:p-8 gap-5 ui-reveal">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-base font-semibold">Voice Recorder</h1>
            <p className="text-xs text-base-content/55 mt-1">
              Record audio without using your camera. Save privately to Google Drive.
            </p>
          </div>
          <RecorderStatus phase={phase} kind="audio" />
        </div>

        {(topicTitle || practice?.prompt) && (
          <div className="rounded-lg border border-base-300 bg-base-200 px-3 py-2 text-xs text-base-content/75">
            <span className="font-semibold">
              {topicTitle ? 'Your five-minute speaking topic:' : 'Practice focus:'}
            </span>{' '}
            {topicTitle || practice.prompt}
          </div>
        )}

        <div className="voice-stage rounded-xl flex flex-col items-center justify-center gap-4 py-12 px-4">
          <div
            className={
              'voice-mic grid place-items-center ' + (phase === 'recording' ? 'is-recording' : '')
            }
          >
            {phase === 'recording' ? <AudioLines size={34} /> : <Mic size={34} />}
          </div>
          <div className="font-mono text-3xl tracking-tight tabular-nums">{clock(elapsed)}</div>
          <p className="text-xs text-base-content/60">
            {phase === 'recording'
              ? 'Capturing your voice · maximum 5 minutes'
              : phase === 'starting'
                ? 'Waiting for microphone permission…'
                : phase === 'processing'
                  ? 'Finalizing your audio…'
                  : phase === 'review'
                    ? 'Listen to your recording before saving'
                    : 'Microphone only · no camera permission required'}
          </p>
          {phase === 'review' && previewUrl && (
            <audio className="w-full max-w-lg" src={previewUrl} controls preload="metadata" />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {(phase === 'starting' || phase === 'processing') && (
            <div className="flex items-center gap-2 text-xs text-base-content/60" role="status">
              <span className="loading loading-spinner loading-sm" />
              {phase === 'starting' ? 'Opening microphone…' : 'Finalizing audio…'}
            </div>
          )}
          {phase === 'idle' && (
            <button
              type="button"
              onClick={start}
              className="btn btn-primary btn-sm voice-record-main"
            >
              <Mic size={16} aria-hidden="true" /> Start voice recording
            </button>
          )}
          {phase === 'recording' && (
            <button type="button" onClick={stop} className="btn btn-error btn-sm voice-record-main">
              <Square size={15} /> Stop recording
            </button>
          )}
          {phase === 'review' && (
            <>
              <button type="button" onClick={reset} disabled={saving} className="btn btn-outline">
                <RotateCcw size={15} /> Discard and retry
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving || !connected}
                className="btn btn-primary"
              >
                {saving ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <CloudUpload size={16} />
                )}
                {saving ? 'Uploading…' : 'Save to Google Drive'}
              </button>
            </>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-base-content/60 border-t border-base-300 pt-4">
          <input
            type="checkbox"
            className="checkbox checkbox-primary checkbox-xs"
            checked={aiConsent}
            onChange={(event) => setAiConsent(event.target.checked)}
          />
          <span>Allow optional AI transcription and feedback on this recording.</span>
        </label>
        {uploadIssue && (
          <DriveUploadNotice
            issue={uploadIssue}
            localUrl={previewUrl}
            kind="audio"
            onRetry={save}
            disabled={saving || !connected}
          />
        )}
        {error && (
          <div role="alert" className="alert alert-error text-sm">
            {error}
          </div>
        )}
        {!connected && (
          <div className="alert bg-base-200 border border-base-300 text-xs">
            <ShieldCheck size={16} /> Sign in to upload recordings to your Google Drive.
          </div>
        )}
      </div>
    </section>
  );
}
