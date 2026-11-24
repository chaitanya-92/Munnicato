import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { calculateWaveformPeaks } from '../lib/mediaWorkspace.js';

const MAX_BYTES = 24 * 1024 * 1024;
const cache = new Map();
const count = 96;

export default function AudioWaveform({ record, duration, position, onSeek }) {
  const key = String(record.id) + ':' + String(record.updatedAt || record.createdAt || '');
  const [result, setResult] = useState(null);
  const abort = useRef(null);
  useEffect(() => () => abort.current?.abort(), [key]);
  const stored =
    Array.isArray(record.waveformPeaks) &&
    record.waveformPeaks.length > 0 &&
    record.waveformPeaks.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
      ? record.waveformPeaks
      : null;
  const peaks = stored || cache.get(key) || (result?.key === key ? result.peaks : null);
  const loading = result?.key === key && result.loading;
  const error = result?.key === key && result.error;
  async function inspect() {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setResult({ key, loading: true });
    let context;
    try {
      if (Number(record.duration) > 900)
        throw new Error(
          'Waveform inspection is limited to recordings under 15 minutes. Playback is still available.',
        );
      const response = await fetch('/api/recordings/' + encodeURIComponent(record.id) + '/media', {
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error('Audio signal unavailable.');
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > MAX_BYTES)
            throw new Error('This recording is too large for local waveform inspection.');
          chunks.push(value);
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error('Waveform decoding is not supported by this browser.');
      context = new AudioContext({ sampleRate: 16000 });
      const buffer = await context.decodeAudioData(bytes.buffer);
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, channel) =>
        buffer.getChannelData(channel),
      );
      const values = calculateWaveformPeaks(channels, count);
      if (controller.signal.aborted) return;
      if (cache.size >= 24) cache.delete(cache.keys().next().value);
      cache.set(key, values);
      setResult({ key, peaks: values });
    } catch (cause) {
      if (!controller.signal.aborted)
        setResult({ key, error: cause.message || 'Waveform unavailable.' });
    } finally {
      if (context) await context.close().catch(() => {});
    }
  }
  const progress = duration > 0 ? Math.max(0, Math.min(1, position / duration)) : 0;
  const clipId = useId();
  const signalPath = useMemo(
    () =>
      (peaks || [])
        .map((peak, index) => {
          const height = Math.max(1, peak * 76);
          const x = (index * 384) / peaks.length;
          const width = Math.max(0.5, 384 / peaks.length - 1.5);
          return (
            'M' + x + ' ' + (80 - height) / 2 + 'h' + width + 'v' + height + 'h-' + width + 'Z'
          );
        })
        .join(' '),
    [peaks],
  );
  return (
    <div className="voice-waveform">
      {peaks ? (
        <div className="voice-waveform-signal">
          <svg viewBox="0 0 384 80" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={384 * progress} height="80" />
              </clipPath>
            </defs>
            <path d={signalPath} fill="currentColor" opacity=".38" />
            <path d={signalPath} fill="var(--color-primary)" clipPath={'url(#' + clipId + ')'} />
          </svg>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(position, duration || 1)}
            disabled={!duration}
            aria-label="Seek using audio waveform"
            onChange={(event) => onSeek(Number(event.target.value))}
          />
        </div>
      ) : (
        <div className="voice-waveform-placeholder">
          <span>{loading ? 'Decoding actual audio signal…' : error || 'Waveform not loaded'}</span>
          <button
            type="button"
            className="btn btn-outline btn-xs"
            disabled={loading}
            onClick={inspect}
          >
            {loading ? 'Preparing…' : error ? 'Retry waveform' : 'Inspect waveform'}
          </button>
        </div>
      )}
    </div>
  );
}
