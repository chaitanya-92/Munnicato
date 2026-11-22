import {
  Video,
  Square,
  RotateCcw,
  CloudUpload,
  VideoOff,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import DaisyDropdown from '../components/DaisyDropdown.jsx';
import { clock } from '../lib/format.js';

export default function StudioView({
  status,
  phase,
  videoBlob,
  videoUrl,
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
      <section id="studio" className="studio-workspace max-w-5xl mx-auto pt-3 md:pt-4 pb-2">
        <div className="card bg-base-100 border border-base-300 shadow-sm p-3 md:p-4">
          <div className="flex justify-between gap-3 items-center mb-2">
            <div>
              <h3 className="font-semibold text-sm">Studio</h3>
              <p className="text-[11px] text-base-content/50">
                Record and save to Google Drive · 5 minute sessions
              </p>
            </div>
            <span
              className={
                'badge badge-sm border-0 ' +
                (phase === 'recording' ? 'badge-error' : 'bg-pink-50 text-primary')
              }
            >
              {phase === 'recording' ? '● Recording' : phase === 'review' ? 'Review' : 'Ready'}
            </span>
          </div>
          <div className="studio-preview rounded-lg overflow-hidden bg-[#29232b] flex items-center justify-center relative">
            {phase === 'review' && videoBlob ? (
              <video src={videoUrl} controls playsInline className="h-full w-full" />
            ) : stream ? (
              <video
                ref={player}
                autoPlay
                muted
                playsInline
                className="w-full h-full scale-x-[-1]"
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
          <div className="studio-toolbar flex flex-wrap gap-3 items-center justify-between pt-3 pb-2">
            <div className="flex flex-wrap items-center gap-2">
              {phase === 'idle' && (
                <button className="btn btn-primary btn-sm" onClick={openCamera}>
                  <Video size={15} /> Enable camera
                </button>
              )}
              {phase === 'ready' && (
                <>
                  <button className="btn btn-primary btn-sm" onClick={start}>
                    <span className="text-[10px]">●</span> Start recording
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={release}>
                    <VideoOff size={15} /> Turn off
                  </button>
                </>
              )}
              {phase === 'recording' && (
                <button className="btn btn-error btn-sm" onClick={finish}>
                  <Square size={14} /> Stop recording
                </button>
              )}
              {phase === 'review' && (
                <>
                  <button className="btn btn-outline btn-sm border-base-300" onClick={retake}>
                    <RotateCcw size={14} /> Retake
                  </button>
                  <button
                    disabled={!videoBlob || !status?.connected || saving}
                    className="btn btn-primary btn-sm"
                    onClick={save}
                  >
                    {saving ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <CloudUpload size={15} />
                    )}{' '}
                    {saving ? 'Uploading…' : 'Save to Google Drive'}
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
              <div className="w-40 max-w-[calc(50vw-28px)]">
                <DaisyDropdown
                  label="Camera device"
                  value={cameraId}
                  disabled={phase === 'recording'}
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
              <div className="w-44 max-w-[calc(50vw-28px)]">
                <DaisyDropdown
                  label="Microphone device"
                  value={micId}
                  disabled={phase === 'recording'}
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
              {stream && phase !== 'recording' && (
                <button
                  className="btn btn-ghost btn-sm btn-square"
                  title="Apply selected camera and microphone"
                  aria-label="Apply selected devices"
                  onClick={openCamera}
                >
                  <RefreshCw size={15} />
                </button>
              )}
            </div>
          </div>
          <label className="flex gap-2 text-[11px] leading-4 text-base-content/60 items-center border-t border-base-300 pt-2">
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
