import React, { useEffect, useRef, useState } from 'react';
import {
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  SlidersHorizontal,
  Music2,
  X,
  Check,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  ChevronDown,
  Maximize,
} from 'lucide-react';
import { clock } from '../lib/format.js';
import { CROP_RATIOS, FILTERS, cropRect, exportEditedMedia } from '../lib/videoEditing.js';
import AppModal from './AppModal.jsx';
import { AnimatedSegmentedControl } from './motion/PremiumMotion.jsx';
import VideoTimeline from '../features/recordings/VideoTimeline.jsx';

const FULL_FRAME = { x: 0, y: 0, width: 1, height: 1 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function CropPicker({ value, onChange, disabled }) {
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    CROP_RATIOS.findIndex((item) => item.id === value),
  );
  const [focusedIndex, setFocusedIndex] = useState(selectedIndex);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === 'Escape' && rootRef.current?.contains(event.target)) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape, true);
    };
  }, [open]);
  const pick = (index) => {
    onChange(CROP_RATIOS[index].id);
    setOpen(false);
    triggerRef.current?.focus();
  };
  return (
    <div ref={rootRef} className="crop-picker">
      <button
        type="button"
        ref={triggerRef}
        disabled={disabled}
        className={'crop-picker-trigger' + (open ? ' is-open' : '')}
        aria-label="Crop"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setFocusedIndex(selectedIndex);
          setOpen((wasOpen) => !wasOpen);
        }}
        onKeyDown={(event) => {
          if (!open && ['ArrowDown', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            setFocusedIndex(selectedIndex);
            setOpen(true);
          }
        }}
      >
        <span>{CROP_RATIOS[selectedIndex]?.label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="crop-picker-popover">
          <div
            role="listbox"
            aria-label="Crop options"
            className="crop-picker-options"
            onKeyDown={(event) => {
              let next = focusedIndex;
              if (event.key === 'ArrowDown') next = (next + 1) % CROP_RATIOS.length;
              else if (event.key === 'ArrowUp')
                next = (next - 1 + CROP_RATIOS.length) % CROP_RATIOS.length;
              else if (event.key === 'Home') next = 0;
              else if (event.key === 'End') next = CROP_RATIOS.length - 1;
              else if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                pick(focusedIndex);
                return;
              } else return;
              event.preventDefault();
              setFocusedIndex(next);
              event.currentTarget.querySelectorAll('[role="option"]')[next]?.focus();
            }}
          >
            {CROP_RATIOS.map((item, index) => (
              <button
                type="button"
                role="option"
                key={item.id}
                tabIndex={index === focusedIndex ? 0 : -1}
                aria-selected={value === item.id}
                onMouseEnter={() => setFocusedIndex(index)}
                onClick={() => pick(index)}
                className={
                  'crop-picker-option stack-enter' + (value === item.id ? ' is-selected' : '')
                }
                style={{ '--stack-index': index }}
              >
                <span>{item.label}</span>
                {value === item.id && <Check size={15} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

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
  const [tool, setTool] = useState('crop');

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
      const scale = Math.min(160 / video.videoWidth, 100 / video.videoHeight);
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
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
      if (video.currentTime < start || video.currentTime >= end - 0.05) video.currentTime = start;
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

  const reset = () => {
    videoRef.current?.pause();
    setStart(0);
    setEnd(duration);
    setPosition(0);
    setCrop('original');
    setSelection(FULL_FRAME);
    setFlipX(false);
    setFlipY(false);
    setFilter('none');
    setMuted(false);
    setError('');
    if (videoRef.current) videoRef.current.currentTime = 0;
  };
  const setBoundary = (kind, value) => {
    const minimum = Math.min(0.15, duration);
    const next =
      kind === 'start' ? clamp(value, 0, end - minimum) : clamp(value, start + minimum, duration);
    if (kind === 'start') setStart(next);
    else setEnd(next);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = next;
    }
    setPosition(next);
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
      className="video-editor-modal editing-workspace p-0"
    >
      <header className="video-editor-heading flex items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-5 py-3">
        <div>
          <h2 className="text-base font-semibold">Video editing workspace</h2>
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
      <div className="video-editor-content grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_280px] md:p-5">
        <div className="video-editor-main min-w-0 space-y-3">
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
                '--video-ratio': videoSize.width / videoSize.height,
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
              aria-label="Fullscreen preview"
              onClick={() =>
                cropStageRef.current?.parentElement
                  ?.requestFullscreen?.()
                  .catch(() => setError('Fullscreen preview is unavailable.'))
              }
            >
              <Maximize size={17} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-square btn-sm"
              aria-label={muted ? 'Unmute preview' : 'Mute preview'}
              onClick={() => setMuted((value) => !value)}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
          <VideoTimeline
            blob={videoBlob}
            duration={duration}
            start={start}
            end={end}
            position={position}
            disabled={!ready || processing}
            onSeek={seekTo}
            onBoundary={setBoundary}
          />
        </div>
        <aside className="video-editor-tools min-w-0">
          <AnimatedSegmentedControl
            namespace="video-tools"
            ariaLabel="Editing tools"
            className="editor-tool-tabs"
            items={[
              { value: 'crop', label: 'Crop', icon: Crop },
              { value: 'transform', label: 'Flip', icon: FlipHorizontal2 },
              { value: 'filters', label: 'Filters', icon: SlidersHorizontal },
              { value: 'audio', label: 'Audio', icon: Music2 },
            ]}
            value={tool}
            onChange={setTool}
          />
          <section hidden={tool !== 'crop'} className="editor-tool-panel">
            <label className="flex items-center gap-2 text-sm font-semibold mb-2">
              <Crop size={16} /> Crop
            </label>
            <CropPicker value={crop} disabled={processing} onChange={chooseCrop} />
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
          <section hidden={tool !== 'transform'} className="editor-tool-panel">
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
          <section hidden={tool !== 'filters'} className="editor-tool-panel">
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
          <section hidden={tool !== 'audio'} className="editor-tool-panel space-y-3">
            <h3 className="font-semibold text-sm">Audio</h3>
            <p className="text-xs text-base-content/70">
              Mute the preview or extract audio from the selected interval. Preview mute does not
              remove audio from the saved video.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {muted ? 'Unmute preview' : 'Mute preview'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!ready || processing}
              onClick={() => runExport(true)}
            >
              <Music2 size={15} /> Extract selected audio
            </button>
          </section>
        </aside>
      </div>
      <footer className="video-editor-footer">
        <div className="video-editor-footer-status" aria-live="polite">
          {processing ? (
            <div className="video-editor-saving" role="status">
              <span className="loading loading-spinner loading-sm" />
              <span>Rendering edits · {progress}%</span>
              <progress className="progress progress-primary" value={progress} max={100} />
            </div>
          ) : error ? (
            <span className="video-editor-error" role="alert">
              {error}
            </span>
          ) : (
            <span className="text-xs text-base-content/60">
              Edits are rendered locally. Original remains unchanged.
            </span>
          )}
        </div>
        <div className="video-editor-footer-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={processing || !ready}
            onClick={reset}
          >
            <RotateCcw size={15} /> Reset
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={processing}
            onClick={canClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!ready || processing}
            onClick={() => runExport(true)}
          >
            <Music2 size={15} /> Extract audio
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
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
        </div>
      </footer>
    </AppModal>
  );
}
