import React from 'react';
import { ArrowUpRight, Mic2 } from 'lucide-react';

// A compact entry point to the existing recorder, not a fake audio recording.
// Intentionally never requests microphone access on the public landing page.
export default function VoicePill({ onOpenVoice, variant = 'inline' }) {
  return (
    <button
      type="button"
      className={'ml-voice-pill ml-voice-pill--' + variant}
      onClick={onOpenVoice}
      aria-label="Open the voice recorder for five-minute practice"
    >
      <span className="ml-voice-pill-mic">
        <Mic2 size={17} aria-hidden="true" />
      </span>
      <span className="ml-voice-pill-label">
        <strong>Voice practice</strong>
        <span>Audio only · 5 min</span>
      </span>
      <span className="ml-voice-pill-wave" aria-hidden="true">
        {[8, 14, 9, 20, 13, 17, 11, 23, 15, 9, 19, 12, 8].map((height, i) => (
          <i
            key={i}
            style={{ '--wave-height': height + 'px', '--wave-delay': -(i * 0.13) + 's' }}
          />
        ))}
      </span>
      <ArrowUpRight className="ml-voice-pill-arrow" size={16} aria-hidden="true" />
    </button>
  );
}
