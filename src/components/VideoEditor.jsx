import React, { useEffect, useRef, useState } from 'react';
import {
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Scissors,
  SlidersHorizontal,
  Music2,
  X,
  Check,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { clock } from '../lib/format.js';
import { CROP_RATIOS, FILTERS, cropRect, exportEditedMedia } from '../lib/videoEditing.js';
import AppModal from './AppModal.jsx';

const seconds = (value) => Number(value || 0).toFixed(1);
const FULL_FRAME = { x: 0, y: 0, width: 1, height: 1 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function VideoEditor({ videoBlob, recordedSeconds, onClose, onApply }) {
  const videoRef = useRef(null);
  const cropStageRef = useRef(null);
  const dragRef = useRef(null);
  const [duration, setDuration] = useState(recordedSeconds || 0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(recordedSeconds || 0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [videoSize, setVideoSize] = useState({ width: 16, height: 9 });
  const [crop, setCrop] = useState('original');
  const [selection, setSelection] = useState(FULL_FRAME);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [filter, setFilter] = useState('none');
  const [thumbnail, setThumbnail] = useState('');
  const [ready, setReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  // Generate a fresh object URL for each effect setup. StrictMode runs effect
  // cleanup/setup twice in development, so a useMemo-created URL can be revoked
  // permanently before the browser reads the preview.
  const [previewUrl, setPreviewUrl] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(videoBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoBlob]);

  const selectedFilter = FILTERS.find((option) => option.id === filter);
  const selectedCrop = CROP_RATIOS.find((option) => option.id === crop);
  const canClose = () => {
    if (!processing) onClose();
  };

  const onMetadata = (event) => {
    const video = event.currentTarget;
    if (video.videoWidth && video.videoHeight)
      setVideoSize({ width: video.videoWidth, height: video.videoHeight });
    const length =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : Number(recordedSeconds || 0);
    if (length > 0) {
      setDuration(length);
      setEnd(length);
    }
    setReady(true);
  };

  const makeThumbnail = () => {
    const video = videoRef.current;
    if (!video?.videoWidth || !video?.videoHeight) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setThumbnail(canvas.toDataURL('image/jpeg', 0.65));
    } catch {
      // A preview fallback is used if the browser disallows frame extraction.
    }
  };

  const chooseCrop = (id) => {
    if (processing) return;
    setCrop(id);
    if (id === 'original' || id === 'free') {
      // Leave exposed video outside the selection so dragging anywhere can
      // draw a new region, rather than always moving a full-frame overlay.
      setSelection(id === 'free' ? { x: 0.15, y: 0.15, width: 0.7, height: 0.7 } : FULL_FRAME);
      return;
    }
    const ratio = CROP_RATIOS.find((option) => option.id === id)?.ratio;
    const rect = cropRect(videoSize.width, videoSize.height, ratio);
    setSelection({
      x: rect.x / videoSize.width,
      y: rect.y / videoSize.height,
      width: rect.width / videoSize.width,
      height: rect.height / videoSize.height,
    });
  };

  // Only the video image and crop handles are transformed; the timeline/player UI
  // is rendered separately so a horizontal or vertical flip never mirrors it.
  const point = (event) => {
    const bounds = cropStageRef.current.getBoundingClientRect();
    return {
      x: clamp((event.clientX - bounds.left) / bounds.width, 0, 1),
      y: clamp((event.clientY - bounds.top) / bounds.height, 0, 1),
    };
  };

  const beginCrop = (event) => {
    if (crop !== 'free' || processing || event.button !== 0) return;
    const origin = point(event);
    const mode = event.target.dataset.cropHandle || 'draw';
    dragRef.current = { mode, origin, original: { ...selection } };
    cropStageRef.current.setPointerCapture(event.pointerId);
    event.preventDefault();
  };

  const moveCrop = (event) => {
    const drag = dragRef.current;
    if (!drag || crop !== 'free') return;
    const current = point(event);
    const dx = current.x - drag.origin.x;
    const dy = current.y - drag.origin.y;
    if (drag.mode === 'move') {
      setSelection({
        ...drag.original,
        x: clamp(drag.original.x + dx, 0, 1 - drag.original.width),
        y: clamp(drag.original.y + dy, 0, 1 - drag.original.height),
      });
    } else if (drag.mode === 'resize') {
      setSelection({
        ...drag.original,
        width: clamp(drag.original.width + dx, 0.08, 1 - drag.original.x),
        height: clamp(drag.original.height + dy, 0.08, 1 - drag.original.y),
      });
    } else {
      const left = Math.min(current.x, drag.origin.x);
      const top = Math.min(current.y, drag.origin.y);
      setSelection({
        x: left,
        y: top,
        width: Math.max(0.01, Math.abs(current.x - drag.origin.x)),
        height: Math.max(0.01, Math.abs(current.y - drag.origin.y)),
      });
    }
  };
  const endCropDrag = () => {
    if (dragRef.current?.mode === 'draw') {
      setSelection((current) =>
        current.width < 0.08 || current.height < 0.08 ? FULL_FRAME : current,
      );
    }
    dragRef.current = null;
  };

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (video.currentTime >= end - 0.05) video.currentTime = start;
      try {
        await video.play();
      } catch {
        setError('Playback could not start.');
      }
    } else video.pause();
  };

  const seekTo = (value) => {
    const next = clamp(Number(value), start, end);
    setPosition(next);
    if (videoRef.current) videoRef.current.currentTime = next;
  };

  const runExport = async (audioOnly) => {
    if (processing || !ready) return;
    setError('');
    setProcessing(true);
    setProgress(0);
    videoRef.current?.pause();
    try {
      const result = await exportEditedMedia(
        videoBlob,
        { start, end, crop, cropSelection: selection, flipX, flipY, filter, audioOnly, duration },
        setProgress,
      );
      onApply(result);
    } catch (cause) {
      setError(cause.message || 'Unable to save your changes. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AppModal
      label="Video editor"
      onClose={canClose}
      locked={processing}
      className="video-editor-modal max-w-5xl max-h-[92dvh] overflow-y-auto p-0"
    >
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">Edit recording</h2>
          <p className="text-xs text-base-content/60">
            Preview your changes, then save an edited copy locally.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-square btn-sm"
          disabled={processing}
          aria-label="Close video editor"
          onClick={canClose}
        >
          <X size={18} />
        </button>
      </header>
      <div className="grid gap-5 p-4 md:grid-cols-[minmax(0,1fr)_280px] md:p-6">
        <div className="min-w-0 space-y-4">
          <div className="video-editor-preview">
            {!ready && (
              <div
                className="video-editor-skeleton"
                role="status"
                aria-label="Loading video preview"
              >
                <span className="loading loading-spinner loading-md" />
                <span>Preparing video preview…</span>
              </div>
            )}
            <div
              className="video-editor-stage"
              ref={cropStageRef}
              style={{
                aspectRatio: videoSize.width + ' / ' + videoSize.height,
                width: 'min(100%, ' + (360 * videoSize.width) / videoSize.height + 'px)',
              }}
              onPointerDown={beginCrop}
              onPointerMove={moveCrop}
              onPointerUp={endCropDrag}
              onPointerCancel={endCropDrag}
            >
              <video
                ref={videoRef}
                src={previewUrl}
                playsInline
                preload="auto"
                onLoadedMetadata={onMetadata}
                onLoadedData={makeThumbnail}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(event) => {
                  const next = event.currentTarget.currentTime;
                  setPosition(next);
                  if (next >= end && !event.currentTarget.paused) event.currentTarget.pause();
                }}
                muted={muted}
                style={{
                  filter: selectedFilter?.css || 'none',
                  transform: 'scale(' + (flipX ? -1 : 1) + ', ' + (flipY ? -1 : 1) + ')',
                }}
                className="video-editor-image"
              />
              {crop !== 'original' && (
                <div
                  className={'video-crop-selection' + (crop === 'free' ? ' is-free' : '')}
                  data-crop-handle={crop === 'free' ? 'move' : undefined}
                  style={{
                    left: selection.x * 100 + '%',
                    top: selection.y * 100 + '%',
                    width: selection.width * 100 + '%',
                    height: selection.height * 100 + '%',
                  }}
                >
                  {crop === 'free' && (
                    <span
                      className="video-crop-handle"
                      data-crop-handle="resize"
                      aria-label="Resize crop area"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="video-editor-playback" aria-label="Video playback controls">
            <button
              type="button"
              className="btn btn-ghost btn-square btn-sm"
              title={playing ? 'Pause preview' : 'Play preview'}
              aria-label={playing ? 'Pause preview' : 'Play preview'}
              onClick={togglePlayback}
              disabled={!ready || processing}
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <span className="text-xs tabular-nums min-w-12">{clock(Math.floor(position))}</span>
            <input
              type="range"
              aria-label="Preview timeline"
              className="range range-primary range-xs flex-1"
              min={start}
              max={Math.max(start + 0.1, end)}
              step={0.05}
              value={clamp(position, start, end)}
              disabled={!ready || processing}
              onChange={(event) => seekTo(event.target.value)}
            />
            <span className="text-xs tabular-nums">{clock(Math.floor(end))}</span>
            <button
              type="button"
              className="btn btn-ghost btn-square btn-sm"
              aria-label={muted ? 'Unmute preview' : 'Mute preview'}
              onClick={() => setMuted((value) => !value)}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
          <section className="rounded-xl border border-base-300 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Scissors size={17} /> Trim video
              </h3>
              <span className="text-xs tabular-nums text-base-content/60">
                {seconds(start)}s – {seconds(end)}s
              </span>
            </div>
            <label className="block text-xs text-base-content/70">
              Start · {clock(Math.floor(start))}
              <input
                type="range"
                className="range range-primary range-xs mt-2 w-full"
                min={0}
                max={Math.max(0.1, duration - 0.1)}
                step={0.1}
                value={start}
                disabled={processing || !ready}
                onChange={(event) => {
                  const next = Math.min(Number(event.target.value), end - 0.1);
                  setStart(next);
                  seekTo(next);
                }}
              />
            </label>
            <label className="block text-xs text-base-content/70">
              End · {clock(Math.floor(end))}
              <input
                type="range"
                className="range range-primary range-xs mt-2 w-full"
                min={0.1}
                max={Math.max(duration, 0.1)}
                step={0.1}
                value={end}
                disabled={processing || !ready}
                onChange={(event) => {
                  const next = Math.max(start + 0.1, Number(event.target.value));
                  setEnd(next);
                  if (videoRef.current?.currentTime > next) seekTo(next);
                }}
              />
            </label>
            <p className="text-xs text-base-content/55">
              Selected clip: {seconds(Math.max(0, end - start))} seconds
            </p>
          </section>
        </div>
        <aside className="min-w-0 space-y-5">
          <section>
            <label
              className="flex items-center gap-2 text-sm font-semibold mb-2"
              htmlFor="video-crop"
            >
              <Crop size={16} /> Crop
            </label>
            <select
              id="video-crop"
              className="select select-bordered select-sm w-full"
              value={crop}
              disabled={processing}
              onChange={(event) => chooseCrop(event.target.value)}
            >
              {CROP_RATIOS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-base-content/55">
              {crop === 'free'
                ? 'Drag on the video to draw a crop. Move the selection or drag its corner to resize.'
                : crop === 'original'
                  ? 'Full original frame, without cropping.'
                  : 'Centered crop preview.'}
            </p>
            {crop === 'free' && (
              <button
                type="button"
                className="btn btn-outline btn-xs mt-2"
                onClick={() => setSelection(FULL_FRAME)}
                disabled={processing}
              >
                <RotateCcw size={13} /> Reset crop
              </button>
            )}
          </section>
          <section>
            <p className="text-sm font-semibold mb-2">Flip video</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={processing}
                aria-pressed={flipX}
                className={'btn btn-sm ' + (flipX ? 'btn-primary' : 'btn-outline')}
                onClick={() => setFlipX((value) => !value)}
              >
                <FlipHorizontal2 size={16} /> Horizontal
              </button>
              <button
                type="button"
                disabled={processing}
                aria-pressed={flipY}
                className={'btn btn-sm ' + (flipY ? 'btn-primary' : 'btn-outline')}
                onClick={() => setFlipY((value) => !value)}
              >
                <FlipVertical2 size={16} /> Vertical
              </button>
            </div>
            <p className="mt-1.5 text-xs text-base-content/55">
              Only the video image flips. Controls remain unchanged.
            </p>
          </section>
          <section>
            <h3 className="flex items-center gap-2 text-sm font-semibold mb-2">
              <SlidersHorizontal size={16} /> Filters
            </h3>
            <div className="video-filter-grid" role="group" aria-label="Video filters">
              {FILTERS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  disabled={processing}
                  className={'video-filter-card' + (filter === option.id ? ' is-selected' : '')}
                  aria-pressed={filter === option.id}
                  onClick={() => setFilter(option.id)}
                >
                  <span className="video-filter-image" style={{ filter: option.css }}>
                    {thumbnail ? (
                      <img src={thumbnail} alt="" />
                    ) : (
                      <span className="skeleton w-full h-full" />
                    )}
                  </span>
                  <span className="video-filter-label">{option.label}</span>
                </button>
              ))}
            </div>
          </section>
          {processing && (
            <div
              className="rounded-xl border border-primary/20 bg-primary/5 p-3 space-y-2"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="loading loading-spinner loading-sm" /> Saving changes… {progress}%
              </div>
              <progress className="progress progress-primary w-full" value={progress} max={100} />
              <p className="text-[11px] text-base-content/60">
                Rendering video locally. This can run at playback speed.
              </p>
            </div>
          )}
          {error && (
            <div className="alert alert-error text-xs" role="alert">
              {error}
            </div>
          )}
          <div className="flex flex-col gap-2 border-t border-base-300 pt-4">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!ready || processing}
              onClick={() => runExport(false)}
            >
              {processing ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Check size={16} />
              )}
              {processing ? 'Saving changes…' : 'Save changes'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!ready || processing}
              onClick={() => runExport(true)}
            >
              <Music2 size={16} /> Extract audio only
            </button>
          </div>
          <p className="text-[11px] leading-5 text-base-content/55">
            Edits create a new local preview. Your original is unchanged until you choose to upload.
          </p>
        </aside>
      </div>
    </AppModal>
  );
}
