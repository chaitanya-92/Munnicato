import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, CircleAlert, Mic2, Square } from 'lucide-react';

const LIVE_BARS = 66;
const REVIEW_BARS = 72;

/**
 * React Bits Voice Pill-inspired CONTROLLED presentation.
 * Unlike the standalone React Bits version, this never calls getUserMedia,
 * creates a recorder, or manufactures a waveform: it receives the real
 * recording phase and methods from useVoiceRecorder.
 */
export function VoiceCapsulePill({ phase, onStart, onStop }) {
  const reduced = useReducedMotion();
  const recording = phase === 'recording';
  const starting = phase === 'starting';
  const processing = phase === 'processing';
  return (
    <motion.button
      type="button"
      className={'voice-capsule-pill' + (recording ? ' is-live' : '')}
      aria-label={recording ? 'Stop voice recording' : 'Start voice recording'}
      aria-pressed={recording}
      disabled={starting || processing || (phase !== 'idle' && !recording)}
      onClick={recording ? onStop : onStart}
      animate={{
        width: recording ? 152 : 92,
        height: recording ? 86 : 152,
        borderRadius: recording ? 43 : 46,
      }}
      transition={
        reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }
      }
      whileTap={reduced ? undefined : { scale: 0.97 }}
    >
      <motion.span className="voice-capsule-pill-content" layout="position">
        {recording ? (
          <Square size={21} fill="currentColor" aria-hidden="true" />
        ) : (
          <Mic2 size={34} strokeWidth={1.6} aria-hidden="true" />
        )}
        {recording && <span className="voice-capsule-pill-caption">STOP</span>}
      </motion.span>
    </motion.button>
  );
}

/**
 * The only analyser attaches to the EXISTING stream from useVoiceRecorder.
 * Frequency values (not sine waves or random numbers) drive the heights.
 * It has no audio destination, network side-effects, or input permissions.
 */
export function LiveVoiceWave({ stream, active }) {
  const barWrap = useRef(null);
  useEffect(() => {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    const audioTrack = stream?.getAudioTracks?.().find((track) => track.readyState === 'live');
    if (!active || !audioTrack || !AudioContextCtor) return undefined;

    let context;
    let source;
    let analyser;
    let frame = 0;
    let stopped = false;
    const bars = barWrap.current?.querySelectorAll('.voice-capsule-live-bar') || [];
    try {
      context = new AudioContextCtor();
      analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.75;
      source = context.createMediaStreamSource(stream);
      source.connect(analyser);
      const frequencies = new Uint8Array(analyser.frequencyBinCount);
      const render = () => {
        if (stopped) return;
        analyser.getByteFrequencyData(frequencies);
        const hzStep = context.sampleRate / analyser.fftSize;
        for (let i = 0; i < bars.length; i += 1) {
          // Real speech spectrum from 90 Hz to ~4 kHz, distributed on a log scale.
          const position =
            i < LIVE_BARS / 2
              ? (LIVE_BARS / 2 - i - 1) / (LIVE_BARS / 2)
              : (i - LIVE_BARS / 2) / (LIVE_BARS / 2);
          const frequency = 100 * Math.pow(36, position);
          const bin = Math.max(1, Math.min(frequencies.length - 1, Math.round(frequency / hzStep)));
          const energy =
            (frequencies[bin - 1] +
              frequencies[bin] +
              frequencies[Math.min(frequencies.length - 1, bin + 1)]) /
            (3 * 255);
          const height = Math.round(2 + Math.pow(Math.max(0, energy - 0.035), 0.85) * 76);
          bars[i].style.height = height + 'px';
        }
        frame = window.requestAnimationFrame(render);
      };
      context.resume().catch(() => {});
      frame = window.requestAnimationFrame(render);
    } catch {
      // Recording remains available even when a browser blocks Web Audio.
    }
    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      source?.disconnect();
      analyser?.disconnect();
      context?.close().catch(() => {});
      bars.forEach((bar) => {
        bar.style.height = '2px';
      });
    };
  }, [stream, active]);

  return (
    <div
      className={'voice-capsule-live-wave' + (active ? ' is-active' : '')}
      ref={barWrap}
      aria-hidden="true"
    >
      {Array.from({ length: LIVE_BARS }, (_, index) => (
        <span key={index} className="voice-capsule-live-bar" />
      ))}
    </div>
  );
}

/** Decode only the recorded local blob, never synthesized data. */
export function useRecordedPeaks(audioBlob) {
  const [result, setResult] = useState({ peaks: null, duration: 0, decodeFailed: false });
  useEffect(() => {
    if (!audioBlob) {
      setResult({ peaks: null, duration: 0, decodeFailed: false });
      return undefined;
    }
    let cancelled = false;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      setResult({ peaks: null, duration: 0, decodeFailed: true });
      return undefined;
    }
    let context;
    const decode = async () => {
      try {
        context = new AudioContextCtor();
        const buffer = await audioBlob.arrayBuffer();
        const decoded = await context.decodeAudioData(buffer.slice(0));
        if (cancelled) return;
        const channelCount = Math.min(decoded.numberOfChannels, 2);
        const channels = Array.from({ length: channelCount }, (_, i) => decoded.getChannelData(i));
        const framesPerBar = Math.max(1, Math.floor(decoded.length / REVIEW_BARS));
        const values = Array.from({ length: REVIEW_BARS }, (_, i) => {
          const from = i * framesPerBar;
          const to = Math.min(decoded.length, from + framesPerBar);
          const stride = Math.max(1, Math.floor((to - from) / 350));
          let peak = 0;
          for (let k = from; k < to; k += stride) {
            for (let c = 0; c < channelCount; c += 1) {
              peak = Math.max(peak, Math.abs(channels[c][k] || 0));
            }
          }
          return Math.max(0, Math.min(1, peak));
        });
        const highest = Math.max(...values, 0.001);
        if (!cancelled)
          setResult({
            peaks: values.map((peak) => peak / highest),
            duration: decoded.duration || 0,
            decodeFailed: false,
          });
      } catch {
        if (!cancelled) setResult({ peaks: null, duration: 0, decodeFailed: true });
      } finally {
        context?.close().catch(() => {});
      }
    };
    decode();
    return () => {
      cancelled = true;
    };
  }, [audioBlob]);
  return result;
}

/** React Bits Fade Content-style reveal without adding GSAP for one screen. */
export function FadeContent({ children, className = '' }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.2, 0.75, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** React Bits Status Mark-style glyph, driven ONLY by real workflow state. */
export function StatusMark({ status = 'idle', label }) {
  const reduced = useReducedMotion();
  const busy = status === 'processing';
  const success = status === 'success';
  const error = status === 'error';
  return (
    <span
      className={'voice-capsule-status-mark is-' + status}
      role="status"
      aria-label={label || status}
    >
      <motion.svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <motion.circle
          cx="12"
          cy="12"
          r="9"
          strokeDasharray={busy ? '24 35' : '57 0'}
          animate={busy && !reduced ? { rotate: 360 } : { rotate: 0 }}
          transition={
            busy && !reduced
              ? { duration: 1.2, ease: 'linear', repeat: Infinity }
              : { duration: 0.2 }
          }
          style={{ transformOrigin: '12px 12px' }}
        />
        {success && (
          <motion.path
            d="m7 12 3.5 3.5L17 9"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.24 }}
          />
        )}
        {error && (
          <>
            <path d="M12 7v6" />
            <circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none" />
          </>
        )}
        {!busy && !success && !error && (
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        )}
      </motion.svg>
      {label && <span>{label}</span>}
    </span>
  );
}
