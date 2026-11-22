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
} from 'lucide-react';
import { clock } from '../lib/format.js';
import { CROP_RATIOS, FILTERS, exportEditedMedia } from '../lib/videoEditing.js';

const seconds = (n) => Number(n || 0).toFixed(1);

export default function VideoEditor({ videoBlob, recordedSeconds, onClose, onApply }) {
  const dialogRef = useRef(null);
  const previewRef = useRef(null);
  const [duration, setDuration] = useState(recordedSeconds || 0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(recordedSeconds || 0);
  const [crop, setCrop] = useState('original');
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [filter, setFilter] = useState('none');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const url = URL.createObjectURL(videoBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoBlob]);

  useEffect(() => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
    return () => {
      if (dialogRef.current?.open) dialogRef.current.close();
    };
  }, []);

  const canClose = () => {
    if (!processing) onClose();
  };
  const selectedCrop = CROP_RATIOS.find((option) => option.id === crop);
  const selectedFilter = FILTERS.find((option) => option.id === filter);

  const runExport = async (audioOnly) => {
    if (processing) return;
    setError('');
    setProcessing(true);
    setProgress(0);
    previewRef.current?.pause();

    try {
      const result = await exportEditedMedia(
        videoBlob,
        { start, end, crop, flipX, flipY, filter, audioOnly, duration },
        setProgress,
      );
      onApply(result);
    } catch (cause) {
      setError(cause.message || 'Unable to export your edit.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      onClose={() => {
        if (!dialogRef.current?.open) canClose();
      }}
      onCancel={(event) => {
        if (processing) event.preventDefault();
      }}
    >
      <div className="modal-box max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <div className="sticky top-0 z-10 bg-base-100 flex items-center justify-between gap-4 border-b border-base-300 px-5 py-3">
          <div>
            <h2 className="font-semibold text-base">Edit recording</h2>
            <p className="text-xs text-base-content/55">
              Your edits are processed locally before upload.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-square btn-sm"
            disabled={processing}
            aria-label="Close video editor"
            onClick={canClose}
          >
            <X size={17} />
          </button>
        </div>

        <div className="p-4 md:p-6 grid gap-5 md:grid-cols-[minmax(0,1fr)_250px]">
          <div className="space-y-4 min-w-0">
            <div className="bg-[#211b24] rounded-lg overflow-hidden flex justify-center items-center min-h-44 aspect-video">
              <video
                ref={previewRef}
                src={previewUrl || undefined}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={(event) => {
                  const length = Number(event.currentTarget.duration);
                  if (Number.isFinite(length) && length > 0) {
                    setDuration(length);
                    setEnd(length);
                  }
                }}
                style={{
                  filter: selectedFilter?.css || 'none',
                  transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
                  aspectRatio: selectedCrop?.ratio || 'auto',
                  objectFit: crop === 'original' ? 'contain' : 'cover',
                }}
                className="max-h-[360px] max-w-full h-full"
              />
            </div>

            <div className="border border-base-300 rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium text-sm flex items-center gap-2">
                  <Scissors size={16} /> Trim video
                </h3>
                <span className="text-xs tabular-nums text-base-content/60">
                  {seconds(start)}s – {seconds(end)}s
                </span>
              </div>
              <label className="block text-xs text-base-content/70">
                Start: {clock(Math.floor(start))}
                <input
                  type="range"
                  className="range range-primary range-xs w-full mt-2"
                  min={0}
                  max={Math.max(0.1, duration - 0.1)}
                  step={0.1}
                  value={start}
                  disabled={processing || !duration}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setStart(Math.min(next, end - 0.1));
                    if (previewRef.current) previewRef.current.currentTime = next;
                  }}
                />
              </label>
              <label className="block text-xs text-base-content/70">
                End: {clock(Math.floor(end))}
                <input
                  type="range"
                  className="range range-primary range-xs w-full mt-2"
                  min={0.1}
                  max={Math.max(duration, 0.1)}
                  step={0.1}
                  value={end}
                  disabled={processing || !duration}
                  onChange={(e) => setEnd(Math.max(start + 0.1, Number(e.target.value)))}
                />
              </label>
              <p className="text-[11px] text-base-content/50">
                Selected section: {seconds(Math.max(0, end - start))} seconds.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="video-crop"
                className="text-xs font-medium flex gap-2 items-center mb-2"
              >
                <Crop size={16} /> Crop
              </label>
              <select
                id="video-crop"
                className="select select-bordered select-sm w-full"
                value={crop}
                disabled={processing}
                onChange={(event) => setCrop(event.target.value)}
              >
                {CROP_RATIOS.map((option) => (
                  <option value={option.id} key={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-base-content/50 mt-1">
                Crops the centre of the frame.
              </p>
            </div>

            <div>
              <p className="text-xs font-medium mb-2">Flip</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={`btn btn-sm ${flipX ? 'btn-primary' : 'btn-outline'}`}
                  disabled={processing}
                  onClick={() => setFlipX((x) => !x)}
                >
                  <FlipHorizontal2 size={15} /> Horizontal
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${flipY ? 'btn-primary' : 'btn-outline'}`}
                  disabled={processing}
                  onClick={() => setFlipY((x) => !x)}
                >
                  <FlipVertical2 size={15} /> Vertical
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="video-filter"
                className="text-xs font-medium flex gap-2 items-center mb-2"
              >
                <SlidersHorizontal size={16} /> Filter
              </label>
              <select
                id="video-filter"
                className="select select-bordered select-sm w-full"
                value={filter}
                disabled={processing}
                onChange={(event) => setFilter(event.target.value)}
              >
                {FILTERS.map((option) => (
                  <option value={option.id} key={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="divider my-2" />
            <p className="text-[11px] text-base-content/55">
              Edits export a new recording in your browser. Export runs at playback speed.
              Unsupported browsers will show an error rather than silently uploading unedited media.
            </p>
            {processing && (
              <div aria-live="polite" className="space-y-2">
                <p className="text-xs">Processing recording… {progress}%</p>
                <progress className="progress progress-primary w-full" value={progress} max={100} />
              </div>
            )}
            {error && (
              <div role="alert" className="alert alert-error text-xs">
                {error}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={processing || !duration}
                onClick={() => runExport(false)}
              >
                <Check size={16} /> Apply video edits
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={processing || !duration}
                onClick={() => runExport(true)}
              >
                <Music2 size={16} /> Extract audio only
              </button>
            </div>
          </div>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={canClose} disabled={processing} aria-label="Close editor">
          Close
        </button>
      </form>
    </dialog>
  );
}
