import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Globe2,
  Mic2,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';

const scenarios = [
  {
    label: 'New York',
    hint: 'Interview answers',
    left: '24%',
    top: '45%',
    lead: 'Tell me about yourself',
    detail: 'A concise answer with a clear beginning, middle and finish.',
  },
  {
    label: 'London',
    hint: 'Presentations',
    left: '45%',
    top: '32%',
    lead: 'Introduce your idea',
    detail: 'Open with a central point and make it easy to follow.',
  },
  {
    label: 'Mumbai',
    hint: 'Storytelling',
    left: '66%',
    top: '57%',
    lead: 'Share a meaningful story',
    detail: 'Let the listener picture the moment and why it matters.',
  },
  {
    label: 'Singapore',
    hint: 'Active listening',
    left: '75%',
    top: '67%',
    lead: 'Ask a better question',
    detail: 'Show curiosity, then wait long enough for an answer.',
  },
  {
    label: 'Sydney',
    hint: 'Confidence',
    left: '85%',
    top: '80%',
    lead: 'Speak with intention',
    detail: 'Pause without filling the silence.',
  },
];

export function SignalMap() {
  const [selected, setSelected] = useState(2);
  return (
    <div className="muni-media-panel muni-signal-map-panel">
      <div className="muni-panel-topline">
        <span>
          <Globe2 size={14} /> EVERYWHERE COMMUNICATION MATTERS
        </span>
        <span className="muni-demo-label">ILLUSTRATIVE</span>
      </div>
      <div
        className="muni-map-surface"
        aria-label="Illustrated world map with sample speaking scenarios"
      >
        <svg
          className="muni-map-svg"
          viewBox="0 0 720 342"
          role="img"
          aria-label="Decorative dotted world map connecting example conversation settings"
        >
          <defs>
            <pattern id="muni-map-dots" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2.2" cy="2.2" r="1.65" fill="var(--muni-muted)" opacity=".55" />
            </pattern>
            <linearGradient id="muni-map-link" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--muni-accent)" />
              <stop offset="1" stopColor="var(--muni-chart-secondary)" />
            </linearGradient>
          </defs>
          <g fill="url(#muni-map-dots)">
            <path d="M 52 75 L 77 46 147 28 195 55 224 60 248 93 220 129 193 139 180 163 139 162 120 193 103 171 73 144 51 100 Z" />
            <path d="M 140 171 L 176 181 202 212 220 249 202 287 177 322 153 302 146 260 126 230 Z" />
            <path d="M 304 78 L 316 57 350 47 370 56 398 71 419 58 456 67 474 52 537 58 562 40 629 49 673 70 686 99 655 121 620 121 590 144 557 138 530 161 513 150 476 160 443 145 417 160 390 141 363 158 342 140 321 117 Z" />
            <path d="M 331 160 L 377 153 424 171 436 208 415 251 376 292 358 264 347 227 323 203 Z" />
            <path d="M 472 169 L 524 178 551 201 551 230 523 241 505 216 484 206 Z" />
            <path d="M 574 229 L 619 241 650 276 631 303 583 296 564 274 Z" />
            <path d="M 259 315 L 286 312 301 325 277 336 Z" />
            <path d="M 614 153 L 627 142 638 148 630 165 Z" />
          </g>
          <path
            d="M 177 147 Q 259 70 324 109 T 469 193"
            fill="none"
            stroke="url(#muni-map-link)"
            strokeOpacity=".65"
            strokeDasharray="3 8"
            strokeWidth="1.5"
          />
          <path
            d="M 469 193 Q 541 161 549 229 T 609 278"
            fill="none"
            stroke="url(#muni-map-link)"
            strokeOpacity=".7"
            strokeDasharray="3 8"
            strokeWidth="1.5"
          />
          <path
            d="M 325 112 Q 380 169 468 194"
            fill="none"
            stroke="var(--muni-accent)"
            strokeOpacity=".45"
            strokeWidth="1"
            strokeDasharray="5 9"
          />
        </svg>
        {scenarios.map((scenario, i) => (
          <button
            key={scenario.label}
            type="button"
            title={scenario.hint}
            aria-label={scenario.label + ': ' + scenario.hint}
            aria-pressed={selected === i}
            className={'muni-map-point' + (selected === i ? ' is-active' : '')}
            style={{ left: scenario.left, top: scenario.top }}
            onClick={() => setSelected(i)}
          >
            <span className="muni-map-point-ring" />
            <span className="muni-map-point-core" />
          </button>
        ))}
      </div>
      <div className="muni-map-detail" aria-live="polite">
        <div>
          <span>
            {scenarios[selected].label.toUpperCase()} · {scenarios[selected].hint.toUpperCase()}
          </span>
          <strong>{scenarios[selected].lead}</strong>
          <p>{scenarios[selected].detail}</p>
        </div>
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>
      <p className="muni-panel-footnote">
        Map pins represent example conversation scenarios, not actual users or locations.
      </p>
    </div>
  );
}

const stories = [
  {
    kicker: '01 / OPENING',
    title: 'Start with a thought worth hearing.',
    eyebrow: 'HOOK',
    text: '“I learned something surprising about how people listen.”',
    description: 'Give your audience a reason to care in the first few seconds.',
    skill: 'Opening with intention',
  },
  {
    kicker: '02 / DELIVERY',
    title: 'Pause where the meaning lands.',
    eyebrow: 'PACE',
    text: '“The strongest part of a story is sometimes the silence.”',
    description: 'Make space around the moments that deserve attention.',
    skill: 'Purposeful pauses',
  },
  {
    kicker: '03 / CONNECTION',
    title: 'Finish with something they remember.',
    eyebrow: 'CLOSE',
    text: '“And that is why the way we speak matters.”',
    description: 'End with a clear takeaway rather than fading out.',
    skill: 'Memorable closing',
  },
];

export function StoryPlayer() {
  const [slide, setSlide] = useState(0);
  const reduce = useReducedMotion();
  const story = stories[slide];
  const advance = (delta) =>
    setSlide((current) => (current + delta + stories.length) % stories.length);
  return (
    <div className="muni-media-panel muni-story-player">
      <div className="muni-panel-topline">
        <span>
          <Sparkles size={14} /> STORY PLAYER
        </span>
        <span className="muni-demo-label">TRY IT</span>
      </div>
      <div className="muni-story-stage">
        <div className="muni-story-dots" role="group" aria-label="Choose storytelling step">
          {stories.map((s, i) => (
            <button
              key={s.kicker}
              type="button"
              className={'muni-story-progress' + (slide === i ? ' is-active' : '')}
              aria-label={'Show step ' + (i + 1)}
              aria-pressed={slide === i}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide}
            className="muni-story-slide"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: reduce ? 0 : 0.23 }}
          >
            <span className="muni-story-eyebrow">{story.eyebrow}</span>
            <blockquote>{story.text}</blockquote>
            <p>{story.description}</p>
          </motion.div>
        </AnimatePresence>
        <div className="muni-story-controls">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            aria-label="Previous story step"
            onClick={() => advance(-1)}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <strong>{story.kicker}</strong>
            <span>{story.skill}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => advance(1)}
            aria-label="Next story step"
          >
            {slide === stories.length - 1 ? 'Replay' : 'Next'} <ArrowRight size={15} />
          </button>
        </div>
      </div>
      <p className="muni-panel-footnote">Example three-step storytelling exercise.</p>
    </div>
  );
}

const DEMO_UTTERANCE =
  'Strong communication begins with one intentional pause. Speak clearly, give your words room, and let your message land.';
const BARS = Array.from({ length: 76 }, (_, i) => {
  const v = (i * 17 + (i % 7) * 23 + 19) % 69;
  return 15 + v;
});
export function WaveformPlayer() {
  const [mode, setMode] = useState('idle');
  const [error, setError] = useState('');
  const utteranceRef = useRef(null);
  const reduce = useReducedMotion();
  useEffect(
    () => () => {
      if (typeof window !== 'undefined' && window.speechSynthesis && utteranceRef.current)
        window.speechSynthesis.cancel();
    },
    [],
  );
  const play = () => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setError('Speech preview is unavailable in this browser.');
      return;
    }
    setError('');
    if (mode === 'paused') {
      window.speechSynthesis.resume();
      setMode('playing');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(DEMO_UTTERANCE);
    const google = window.speechSynthesis
      .getVoices()
      .find((v) => /^en[-_]/i.test(v.lang) && /google/i.test(v.name));
    if (google) utterance.voice = google;
    utterance.lang = google?.lang || 'en-US';
    utterance.rate = 0.94;
    utterance.pitch = 1;
    utterance.onend = () => setMode('idle');
    utterance.onerror = (event) => {
      if (!['interrupted', 'canceled'].includes(event.error))
        setError('Unable to play speech preview.');
      setMode('idle');
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setMode('playing');
  };
  const pause = () => {
    window.speechSynthesis?.pause();
    setMode('paused');
  };
  const stop = () => {
    window.speechSynthesis?.cancel();
    utteranceRef.current = null;
    setMode('idle');
  };
  return (
    <div className="muni-media-panel muni-waveform-player">
      <div className="muni-panel-topline">
        <span>
          <AudioLines size={14} /> WAVEFORM PLAYER
        </span>
        <span className="muni-demo-label">AUDIO DEMO</span>
      </div>
      <div className="muni-wave-head">
        <span className="muni-wave-icon">
          <Mic2 size={23} />
        </span>
        <div>
          <strong>Hear a clearer way to speak</strong>
          <p>Sample speech generated in your browser</p>
        </div>
      </div>
      <div
        className={'muni-wave-bars' + (mode === 'playing' && !reduce ? ' is-playing' : '')}
        role="img"
        aria-label="Stylized audio waveform for the example spoken message"
      >
        {BARS.map((value, i) => (
          <i key={i} style={{ height: value + '%', animationDelay: (i % 14) * -0.11 + 's' }} />
        ))}
      </div>
      <div className="muni-wave-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={mode === 'playing' ? pause : play}
          aria-label={
            mode === 'playing'
              ? 'Pause speech preview'
              : mode === 'paused'
                ? 'Resume speech preview'
                : 'Play speech preview'
          }
        >
          {mode === 'playing' ? <Pause size={16} /> : <Play size={16} />}
          {mode === 'playing' ? 'Pause' : mode === 'paused' ? 'Resume' : 'Play sample'}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={stop}
          disabled={mode === 'idle'}
          aria-label="Stop speech preview"
        >
          <Square size={14} />
        </button>
        <span className="muni-wave-status" role="status">
          <Volume2 size={14} />
          {mode === 'playing' ? 'Speaking…' : mode === 'paused' ? 'Paused' : 'Ready'}
        </span>
      </div>
      {error && (
        <p role="alert" className="muni-wave-error">
          {error}
        </p>
      )}
      <p className="muni-panel-footnote">Browser text-to-speech sample, not a saved recording.</p>
    </div>
  );
}
