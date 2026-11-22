import React from 'react';

/**
 * Shared, quiet recorder state indicator.
 * Uses a small dot rather than a thick outlined badge.
 */
const VIDEO_STATES = {
  idle: { label: 'Camera off', color: 'bg-base-content/35' },
  ready: { label: 'Camera ready', color: 'bg-success' },
  recording: { label: 'Recording', color: 'bg-error animate-pulse' },
  processing: { label: 'Finalizing…', color: 'bg-warning' },
  review: { label: 'Review recording', color: 'bg-primary' },
};

const AUDIO_STATES = {
  idle: { label: 'Microphone off', color: 'bg-base-content/35' },
  starting: { label: 'Opening mic…', color: 'bg-warning' },
  recording: { label: 'Recording', color: 'bg-error animate-pulse' },
  processing: { label: 'Finalizing…', color: 'bg-warning' },
  review: { label: 'Review audio', color: 'bg-primary' },
};

export default function RecorderStatus({ phase = 'idle', kind = 'video' }) {
  const states = kind === 'audio' ? AUDIO_STATES : VIDEO_STATES;
  const status = states[phase] || states.idle;
  return (
    <span
      className="inline-flex min-h-7 shrink-0 items-center gap-1.5 rounded-md bg-base-200 px-2.5 py-1 text-[11px] font-medium text-base-content/70"
      role="status"
      aria-live="polite"
    >
      <span className={'h-1.5 w-1.5 shrink-0 rounded-full ' + status.color} aria-hidden="true" />
      {status.label}
    </span>
  );
}
