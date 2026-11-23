import React from 'react';
import {
  Video,
  Square,
  RotateCcw,
  CloudUpload,
  VideoOff,
  RefreshCw,
  ShieldCheck,
  Pencil,
} from 'lucide-react';
import DaisyDropdown from '../components/DaisyDropdown.jsx';
import RecorderStatus from '../components/RecorderStatus.jsx';
import DriveUploadNotice from '../components/DriveUploadNotice.jsx';
import DriveAccessStatus from '../components/DriveAccessStatus.jsx';
import { clock } from '../lib/format.js';

export default function StudioView({
  status,
  cameraBusy,
  topic,
  speakingTopic,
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
  return (
    <>
      {status && !status.oauthConfigured && (
        <div className="alert bg-white border-pink-200 mb-6">
          <ShieldCheck />
          <span>
            Google OAuth is not configured yet. Add your credentials in the server environment to
            activate cloud storage.
          </span>
        </div>
      )}
      <section id="studio" className="studio-workspace w-full pt-4 pb-5">
        <div className="card border border-base-300 bg-base-100 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">Studio</h3>
              <p className="mt-0.5 text-[11px] text-base-content/55">
                Record and save to Google Drive · 5 minute sessions
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <RecorderStatus phase={phase} />
              {(phase === 'idle' || phase === 'ready') && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm border-base-300 hover:border-primary/30"
                  onClick={phase === 'ready' ? release : openCamera}
                  disabled={
                    cameraBusy ||
                    phase === 'recording' ||
                    phase === 'processing' ||
                    phase === 'review' ||
                    saving
                  }
                >
                  {cameraBusy ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : phase === 'ready' ? (
                    <VideoOff size={14} />
                  ) : (
                    <Video size={14} />
                  )}
                  {cameraBusy ? 'Opening…' : phase === 'ready' ? 'Disable camera' : 'Enable camera'}
                </button>
              )}
            </div>
          </div>
          <DriveAccessStatus connected={status?.connected} />
          {speakingTopic && (
            <div className="topic-recording-banner mb-3">
              <div>
                <p className="text-[11px] font-semibold text-primary uppercase tracking-wide">
                  Your five-minute speaking topic
                </p>
                <p className="text-sm font-semibold mt-1">{speakingTopic.title}</p>
              </div>
              <span className="badge badge-primary badge-outline whitespace-nowrap">5 min</span>
            </div>
          )}
          {!speakingTopic && topic && (
            <div className="mb-3 rounded-lg border border-base-300 bg-base-200 px-3 py-2 text-xs leading-5">
              <span>
                <strong className="font-semibold">Practice focus:</strong> {topic}
              </span>
            </div>
          )}
          <div className="studio-preview relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-xl bg-[#29232b]">
            {phase === 'review' && exportKind === 'audio' && audioUrl ? (
              <div className="text-center w-full max-w-md px-6">
                <p className="text-white text-sm mb-4">Extracted audio preview</p>
                <audio src={audioUrl} controls className="w-full" />
              </div>
            ) : phase === 'review' && videoBlob ? (
              <video src={videoUrl} controls playsInline className="h-full w-full" />
            ) : phase === 'processing' ? (
              <div className="flex flex-col items-center gap-3 text-white/80" role="status">
                <span className="loading loading-spinner loading-md" />
                <p className="text-xs">Finalizing your recording…</p>
              </div>
            ) : stream ? (
              <video
                ref={player}
                autoPlay
                muted
                playsInline
                className="h-full w-full scale-x-[-1] object-contain"
              />
            ) : (
              <div className="text-white/75 text-center">
                <Video size={40} className="mx-auto mb-3" />
                <b className="text-sm text-white">Camera preview</b>
                <p className="text-xs mt-2">Enable camera and microphone to begin</p>
              </div>
            )}
            {phase === 'recording' && (
              <div className="absolute top-3 left-3 bg-black/70 text-white rounded-lg px-3 py-1.5 font-mono text-xs">
                <span className="text-red-500 rec-dot">●</span> {clock(seconds)} / {clock(duration)}
              </div>
            )}
          </div>
          <div className="studio-toolbar flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-3 pb-3">
            <div className="studio-actions flex flex-wrap items-center gap-2">
              {['idle', 'ready', 'recording'].includes(phase) && (
                <div className="studio-record-slots">
                  <span
                    className="tooltip tooltip-bottom"
                    data-tip={
                      phase === 'recording'
                        ? 'Already recording'
                        : phase === 'ready'
                          ? 'Start recording'
                          : 'Enable camera first'
                    }
                  >
                    <button
                      type="button"
                      className="studio-record-button studio-record-start"
                      aria-label="Start recording"
                      onClick={start}
                      disabled={phase !== 'ready' || cameraBusy || saving}
                    >
                      <span className="record-circle" aria-hidden="true" />
                    </button>
                  </span>
                  <span
                    className="tooltip tooltip-bottom"
                    data-tip={phase === 'recording' ? 'Stop recording' : 'No active recording'}
                  >
                    <button
                      type="button"
                      className="studio-record-button studio-record-stop"
                      aria-label="Stop recording"
                      onClick={finish}
                      disabled={phase !== 'recording'}
                    >
                      <Square size={17} fill="currentColor" aria-hidden="true" />
                    </button>
                  </span>
                </div>
              )}
              {phase === 'processing' && (
                <span
                  role="status"
                  className="inline-flex items-center gap-2 text-xs text-base-content/70"
                >
                  <span className="loading loading-spinner loading-sm" />
                  Finalizing recording…
                </span>
              )}
              {phase === 'review' && (
                <>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={retake}
                    disabled={saving}
                  >
                    <RotateCcw size={14} /> Retake
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={edit}
                    disabled={!videoBlob || exportKind === 'audio' || saving}
                  >
                    <Pencil size={14} /> Edit video
                  </button>
                  <button
                    type="button"
                    disabled={(!videoBlob && !audioUrl) || !status?.connected || saving}
                    className="btn btn-primary btn-sm"
                    onClick={save}
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <CloudUpload size={15} />
                    )}
                    {saving
                      ? 'Uploading…'
                      : exportKind === 'audio'
                        ? 'Save audio to Drive'
                        : 'Save video to Drive'}
                  </button>
                </>
              )}
            </div>
            {['idle', 'ready', 'recording'].includes(phase) && (
              <div
                className={
                  'studio-device-options flex min-w-0 flex-wrap items-center justify-end gap-2' +
                  (phase === 'recording' ? ' is-hidden' : '')
                }
              >
                <div className="w-40 max-w-full">
                  <DaisyDropdown
                    label="Camera device"
                    value={cameraId}
                    disabled={
                      phase === 'recording' ||
                      phase === 'processing' ||
                      phase === 'review' ||
                      cameraBusy
                    }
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
                <div className="w-44 max-w-full">
                  <DaisyDropdown
                    label="Microphone device"
                    value={micId}
                    disabled={
                      phase === 'recording' ||
                      phase === 'processing' ||
                      phase === 'review' ||
                      cameraBusy
                    }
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
                {stream && (phase === 'ready' || phase === 'recording') && (
                  <button
                    className="btn btn-ghost btn-sm btn-square"
                    title="Apply selected camera and microphone"
                    aria-label="Apply selected devices"
                    onClick={openCamera}
                    disabled={cameraBusy || phase !== 'ready'}
                  >
                    <RefreshCw size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
          {phase === 'review' && uploadFailure && (
            <DriveUploadNotice
              issue={uploadFailure}
              localUrl={exportKind === 'audio' ? audioUrl : videoUrl}
              kind={exportKind}
              onRetry={save}
              disabled={saving}
            />
          )}
          {phase === 'review' && !status?.connected && (
            <div className="alert bg-base-200 border border-base-300 text-xs py-2 mt-2">
              <ShieldCheck size={16} />
              <span>Sign in with an approved Google account to save your recording to Drive.</span>
            </div>
          )}
          <label className="flex items-start gap-2 border-t border-base-300 pt-3 text-[11px] leading-5 text-base-content/60">
            <input
              type="checkbox"
              className="checkbox checkbox-primary checkbox-xs"
              checked={aiConsent}
              onChange={(e) => setAiConsent(e.target.checked)}
            />
            <span>
              Allow AI transcription and speech feedback. Audio is sent to the configured AI
              provider only with consent.
            </span>
          </label>
        </div>
      </section>
    </>
  );
}
