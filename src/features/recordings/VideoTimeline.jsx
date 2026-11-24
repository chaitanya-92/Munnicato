import React, { useEffect, useRef, useState } from 'react';
import { Scissors } from 'lucide-react';
import { timecode } from '../../lib/mediaWorkspace.js';

const FRAME_COUNT = 8;
function waitFor(video, event, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Cancelled'));
      return;
    }
    const timer = setTimeout(fail, 3500);
    function cleanup() {
      clearTimeout(timer);
      video.removeEventListener(event, done);
      video.removeEventListener('error', fail);
      signal.removeEventListener('abort', fail);
    }
    function done() {
      cleanup();
      resolve();
    }
    function fail() {
      cleanup();
      reject(new Error('Frame unavailable'));
    }
    video.addEventListener(event, done, { once: true });
    video.addEventListener('error', fail, { once: true });
    signal.addEventListener('abort', fail, { once: true });
  });
}

function useFilmstrip(blob, duration) {
  const [state, setState] = useState({ frames: [], status: 'idle' });
  useEffect(() => {
    if (!blob || !(duration > 0)) return;
    const controller = new AbortController();
    const video = document.createElement('video');
    const url = URL.createObjectURL(blob);
    video.muted = true;
    video.preload = 'auto';
    video.playsInline = true;
    setState({ frames: [], status: 'loading' });
    (async () => {
      const frames = [];
      try {
        const loaded = waitFor(video, 'loadeddata', controller.signal);
        video.src = url;
        await loaded;
        const canvas = document.createElement('canvas');
        const scale = Math.min(144 / video.videoWidth, 90 / video.videoHeight);
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const context = canvas.getContext('2d');
        for (let i = 0; i < FRAME_COUNT; i++) {
          if (controller.signal.aborted) return;
          const time = (duration * (i + 0.5)) / FRAME_COUNT;
          if (Math.abs(video.currentTime - time) > 0.01) {
            const sought = waitFor(video, 'seeked', controller.signal);
            video.currentTime = time;
            await sought;
          }
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push({ src: canvas.toDataURL('image/jpeg', 0.65), time });
        }
        if (!controller.signal.aborted) setState({ frames, status: 'ready' });
      } catch {
        if (!controller.signal.aborted) setState({ frames, status: 'unavailable' });
      } finally {
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(url);
      }
    })();
    return () => {
      controller.abort();
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
    };
  }, [blob, duration]);
  return state;
}

export default function VideoTimeline({
  blob,
  duration,
  start,
  end,
  position,
  disabled,
  onSeek,
  onBoundary,
}) {
  const { frames, status } = useFilmstrip(blob, duration);
  const track = useRef(null);
  const drag = useRef(null);
  const fraction = (time) =>
    duration > 0 ? Math.max(0, Math.min(100, (time / duration) * 100)) : 0;
  const atPointer = (event) => {
    const box = track.current.getBoundingClientRect();
    return Math.max(0, Math.min(duration, ((event.clientX - box.left) / box.width) * duration));
  };
  const move = (event) => {
    if (!drag.current || disabled) return;
    const value = Math.round((atPointer(event) - drag.current.offset) * 1000) / 1000;
    if (drag.current.kind === 'playhead') onSeek(value);
    else onBoundary(drag.current.kind, value);
  };
  const begin = (event, kind) => {
    if (disabled || event.button !== 0) return;
    event.stopPropagation();
    const offset =
      kind === 'start' ? atPointer(event) - start : kind === 'end' ? atPointer(event) - end : 0;
    drag.current = { kind, offset };
    track.current.setPointerCapture(event.pointerId);
    move(event);
  };
  const handleKey = (event, kind) => {
    if (disabled || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = kind === 'start' ? start : kind === 'end' ? end : position;
    const value =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? duration
          : current + (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 1 : 0.05);
    if (kind === 'playhead') onSeek(value);
    else onBoundary(kind, value);
  };
  return (
    <section className="editor-timeline" aria-label="Video trim timeline">
      <div className="editor-timeline-header">
        <h3>
          <Scissors size={16} /> Timeline
        </h3>
        <span>
          {timecode(position)} / {timecode(duration)}
        </span>
      </div>
      <div
        className="editor-filmstrip"
        ref={track}
        onPointerDown={(event) => begin(event, 'playhead')}
        onPointerMove={move}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div className="editor-filmstrip-frames" aria-hidden="true">
          {Array.from({ length: FRAME_COUNT }, (_, index) =>
            frames[index] ? (
              <img key={index} src={frames[index].src} alt="" />
            ) : (
              <span key={index} className={status === 'loading' ? 'skeleton' : ''} />
            ),
          )}
        </div>
        <div
          className="editor-clip-selection"
          style={{ left: fraction(start) + '%', width: fraction(end) - fraction(start) + '%' }}
        />
        {['start', 'end', 'playhead'].map((kind) => {
          const value = kind === 'start' ? start : kind === 'end' ? end : position;
          return (
            <button
              key={kind}
              type="button"
              role="slider"
              aria-label={
                kind === 'start' ? 'Trim start' : kind === 'end' ? 'Trim end' : 'Playhead'
              }
              aria-valuemin={0}
              aria-valuemax={duration}
              aria-valuenow={value}
              aria-valuetext={timecode(value)}
              disabled={disabled}
              className={'editor-timeline-handle is-' + kind}
              style={{ left: fraction(value) + '%' }}
              onPointerDown={(event) => begin(event, kind)}
              onKeyDown={(event) => handleKey(event, kind)}
            />
          );
        })}
      </div>
      <div className="editor-timeline-ruler">
        <span>{timecode(0)}</span>
        <span>{timecode(duration / 2)}</span>
        <span>{timecode(duration)}</span>
      </div>
      <div className="editor-timeline-fields">
        <label>
          In{' '}
          <input
            type="number"
            className="input input-sm"
            aria-label="Trim start seconds"
            step=".05"
            min="0"
            max={end}
            value={Number(start.toFixed(3))}
            disabled={disabled}
            onChange={(event) => {
              if (event.target.value !== '') onBoundary('start', Number(event.target.value));
            }}
          />
        </label>
        <label>
          Out{' '}
          <input
            type="number"
            className="input input-sm"
            aria-label="Trim end seconds"
            step=".05"
            min={start}
            max={duration}
            value={Number(end.toFixed(3))}
            disabled={disabled}
            onChange={(event) => {
              if (event.target.value !== '') onBoundary('end', Number(event.target.value));
            }}
          />
        </label>
        <span>Selected {timecode(end - start)}</span>
      </div>
      {status === 'unavailable' && (
        <p className="text-xs text-base-content/60">
          Some video frames could not be decoded. Timeline controls remain available.
        </p>
      )}
    </section>
  );
}
