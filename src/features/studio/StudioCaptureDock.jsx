import React from 'react';
import { VideoOff, Video, Mic2, Square, RotateCcw, Pencil, CloudUpload, Settings2, ShieldCheck, Minimize2, Maximize2 } from 'lucide-react';

export default function StudioCaptureDock({ showCameraAction, phase, release, openCamera, busy, cameraBusy, meterRef, hasLevel, hasMic, start, saving, isLive, finish, inReview, retake, edit, videoBlob, exportKind, saveDisabled, save, showDevices, devicesButtonRef, panelKind, setPanelKind, consentButtonRef, aiConsent, fullscreenSupported, toggleFullscreen, hasCamera, fullscreen }) {
  return (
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
                      ? 'Turn camera and microphone off'
                      : 'Turn camera and microphone on'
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
                  ref={devicesButtonRef}
                  className={
                    'btn btn-ghost studio-dock-settings' +
                    (panelKind === 'devices' ? ' is-open' : '')
                  }
                  onClick={() => setPanelKind((old) => (old === 'devices' ? null : 'devices'))}
                  aria-expanded={panelKind === 'devices'}
                  aria-controls="studio-floating-controls"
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
                  (panelKind === 'consent' ? ' is-open' : '') +
                  (aiConsent ? ' is-enabled' : '')
                }
                aria-label="AI feedback options"
                aria-describedby="studio-ai-feedback-state"
                aria-expanded={panelKind === 'consent'}
                aria-controls="studio-floating-controls"
                disabled={saving}
                onClick={() => setPanelKind((old) => (old === 'consent' ? null : 'consent'))}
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
  );
}
