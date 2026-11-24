import React, { useEffect, useRef } from 'react';
import { Camera, CameraOff, Mic, Square } from 'lucide-react';
import useMicrophoneLevel from '../../hooks/useMicrophoneLevel.js';

export default function PracticeMirror({ capture }) {
  const video = useRef(null);
  const meter = useRef(null);
  const camera = Boolean(capture.stream?.getVideoTracks().length);
  const mic = Boolean(capture.stream?.getAudioTracks().length);
  const available = useMicrophoneLevel(capture.stream, mic, meter);
  useEffect(() => {
    const node = video.current;
    if (!node || !camera) return;
    node.srcObject = capture.stream;
    node.play().catch(() => {});
    return () => {
      node.srcObject = null;
    };
  }, [camera, capture.stream]);
  return (
    <section className="pron-panel pron-mirror">
      <div className="pron-panel-heading">
        <Camera size={17} />
        <h2>Private practice mirror</h2>
      </div>
      <p className="pron-mirror-intro">Use the camera to compare your mouth shape, or the microphone meter to check relative voice activity. Neither records anything.</p>
      <div className="pron-mirror-preview">
        {camera ? (
          <video ref={video} muted playsInline autoPlay aria-label="Live mirrored camera preview" />
        ) : (
          <div>
            <CameraOff size={28} />
            <strong>Camera is off</strong>
            <span>Compare your mouth position using a live mirror.</span>
          </div>
        )}
      </div>
      <div className="pron-device-actions">
        <button
          type="button"
          className={'btn btn-sm '+(camera?'btn-outline':'btn-primary')}
          disabled={capture.pending}
          onClick={() => (camera ? capture.stop() : capture.start('camera'))}
        >
          <Camera size={15} />
          {camera ? 'Stop camera' : 'Open mirror'}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={capture.pending}
          onClick={() => (mic ? capture.stop() : capture.start('microphone'))}
        >
          {mic ? <Square size={14} /> : <Mic size={15} />} {mic ? 'Stop meter' : 'Enable mic meter'}
        </button>
      </div>
      {capture.pending && (
        <p role="status" className="text-xs">
          Waiting for device permission…
        </p>
      )}
      {capture.error && (
        <p role="alert" className="text-xs text-error">
          {capture.error}
        </p>
      )}
      {mic && (
        <div className="pron-meter-box">
          <div ref={meter} className="pron-level-meter" aria-hidden="true">
            <span />
          </div>
          <p className="text-xs">
            {available
              ? 'Relative microphone activity — not calibrated dB or a voice score.'
              : 'Microphone level monitoring is unavailable.'}
          </p>
        </div>
      )}
      <p className="pron-muted">
        Preview and meter are local only. Camera and microphone are mutually exclusive and stop when
        you leave this page.
      </p>
    </section>
  );
}
