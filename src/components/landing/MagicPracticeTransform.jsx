import { Panel, PanelRow } from '../ui/Panel.jsx';
import { SectionIntro } from './LandingSections.jsx';
import React, { useEffect, useRef, useState } from 'react';
import usePageVisibility from '../../hooks/usePageVisibility.js';
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'motion/react';
import { SlidingIndicator } from '../motion/PremiumMotion.jsx';
import {
  ArrowRight,
  AudioLines,
  Check,
  ChevronRight,
  CirclePause,
  CirclePlay,
  Headphones,
  Lightbulb,
  Mic2,
  RotateCcw,
} from 'lucide-react';

// An original transformation sequence illustrating the existing practice loop.
// No processing, recording, or AI requests are made by this visual.
const stages = [
  {
    label: 'Choose a focus',
    icon: Lightbulb,
    category: 'SPEAKING PROMPT',
    document: 'What makes a conversation memorable?',
    documentHint: 'Topic suggestion · 5 minutes',
    result: 'A clear starting point',
    sub: 'Find a subject worth exploring in your own words.',
    outputs: ['Topic selected', 'Ready to speak', 'Your perspective'],
  },
  {
    label: 'Record a take',
    icon: Mic2,
    category: 'PRACTICE SESSION',
    document: 'Your voice, in your own words.',
    documentHint: 'Audio or video · private session',
    result: 'A session you can revisit',
    sub: 'Speak naturally and save privately when connected.',
    outputs: ['Capture your voice', 'Keep your pace', 'Save privately'],
  },
  {
    label: 'Review & reflect',
    icon: Headphones,
    category: 'LISTENING BACK',
    document: 'Listen for pacing, pauses and clarity.',
    documentHint: 'Playback · optional feedback',
    result: 'One useful insight',
    sub: 'Notice what worked and choose a detail to improve.',
    outputs: ['Listen back', 'Notice a pattern', 'Find one focus'],
  },
  {
    label: 'Repeat deliberately',
    icon: RotateCcw,
    category: 'NEXT PRACTICE',
    document: 'Try the same thought with a stronger opening.',
    documentHint: 'Next session · small improvements',
    result: 'Progress through practice',
    sub: 'Make one adjustment, take another recording and repeat.',
    outputs: ['Try again', 'Make it clearer', 'Build the habit'],
  },
];

export default function MagicPracticeTransform({ onOpenWorkspace }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hoveredStep, setHoveredStep] = useState(null);
  const [rotationKey, setRotationKey] = useState(0);
  const current = stages[step];
  const Icon = current.icon;
  const pageVisible = usePageVisibility();
  const autoplay = inView && pageVisible && !paused && !reducedMotion;

  useEffect(() => {
    if (!autoplay) return undefined;
    const interval = window.setInterval(() => setStep((old) => (old + 1) % stages.length), 4500);
    return () => window.clearInterval(interval);
  }, [autoplay, rotationKey]);

  // Manual selection restarts the autoplay interval instead of permanently pausing it.
  // Only the dedicated Pause control disables automatic stage rotation.
  const selectStep = (index) => {
    setStep(index);
    setRotationKey((version) => version + 1);
  };

  return (
    <section
      className="ml-transform-section"
      id="landing-transform"
      ref={ref}
      aria-labelledby="ml-transform-title"
    >
      <motion.div
        className="ml-transform-heading"
        initial={reducedMotion ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: reducedMotion ? 0 : 0.6 }}
      >
        <SectionIntro className="" id="ml-transform-title" overline="PRACTICE BECOMES PROGRESS" icon={Mic2}
          title={<>A little practice. <em>A meaningful difference.</em></>}
          text="Small, intentional actions turn an ordinary conversation into a skill you can build."/>
      </motion.div>

      <Panel className="ml-transform-frame">
        <PanelRow part="header" className="ml-transform-toolbar">
          <span className="ml-transform-breadcrumb">
            <span className="ml-transform-activity-dot" />
            YOUR GROWTH ENGINE <span className="ml-transform-toolbar-divider">/</span> HOW IT WORKS
          </span>
          <div className="ml-transform-toolbar-actions">
            <span className="ml-transform-demo-tag">ANIMATED EXAMPLE</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm ml-transform-play"
              aria-label={
                paused ? 'Play automatic practice animation' : 'Pause automatic practice animation'
              }
              aria-pressed={paused}
              onClick={() => setPaused((old) => !old)}
            >
              {paused ? (
                <CirclePlay size={17} aria-hidden="true" />
              ) : (
                <CirclePause size={17} aria-hidden="true" />
              )}
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </PanelRow>

        <div className="ml-transform-sequence" aria-label="Practice transformation visualization">
          <div className="ml-transform-source">
            <span className="ml-transform-overline">01 / INPUT</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                className="ml-transform-paper"
                key={'paper-' + step}
                initial={reducedMotion ? false : { opacity: 0, x: -28, rotate: -4 }}
                animate={{ opacity: 1, x: 0, rotate: -2 }}
                exit={reducedMotion ? undefined : { opacity: 0, x: 40, scale: 0.88, rotate: 6 }}
                transition={{ duration: reducedMotion ? 0 : 0.48, ease: [0.2, 1, 0.3, 1] }}
              >
                <span className="ml-transform-paper-top">
                  <AudioLines size={15} aria-hidden="true" /> {current.category}
                </span>
                <strong>{current.document}</strong>
                <span className="ml-transform-paper-rule" />
                <span className="ml-transform-paper-rule short" />
                <small>{current.documentHint}</small>
              </motion.article>
            </AnimatePresence>
          </div>
          <div className="ml-transform-center" aria-hidden="true">
            <span className="ml-transform-bridge ml-transform-bridge-left" />
            <span className="ml-transform-engine">
              <RotateCcw size={28} />
            </span>
            <span className="ml-transform-bridge ml-transform-bridge-right" />
          </div>
          <div className="ml-transform-output">
            <span className="ml-transform-overline">02 / GROWTH</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={'result-' + step}
                className="ml-transform-result"
                initial={reducedMotion ? false : { opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -18 }}
                transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.12 }}
              >
                <span className="ml-transform-result-icon">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <strong>{current.result}</strong>
                <p>{current.sub}</p>
                <div className="ml-transform-output-chips" aria-label="Practice outcomes">
                  {current.outputs.map((text, i) => (
                    <motion.span
                      key={text}
                      initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: reducedMotion ? 0 : 0.26 + i * 0.1,
                        duration: reducedMotion ? 0 : 0.3,
                      }}
                    >
                      <Check size={12} aria-hidden="true" /> {text}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <LayoutGroup id="munnicato-practice-transform">
          <div
            className="ml-transform-stage-picker"
            role="group"
            aria-label="Choose transformation stage"
            onPointerLeave={() => setHoveredStep(null)}
          >
            {stages.map((stage, i) => {
              const StageIcon = stage.icon;
              return (
                <button
                  key={stage.label}
                  type="button"
                  className={
                    'ml-transform-stage motion-pill-item' + (step === i ? ' is-active' : '')
                  }
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setHoveredStep(i);
                  }}
                  onFocus={() => setHoveredStep(i)}
                  onBlur={() => setHoveredStep(null)}
                  aria-pressed={step === i}
                  onClick={() => selectStep(i)}
                >
                  <SlidingIndicator
                    active={step === i}
                    hovered={hoveredStep === i}
                    rounded={false}
                  />
                  <span className="ml-transform-stage-index">0{i + 1} / 04</span>
                  <span className="ml-transform-stage-title">
                    <StageIcon size={16} aria-hidden="true" />
                    {stage.label}
                  </span>
                  <span className="ml-transform-stage-meter">
                    <span />
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <PanelRow part="footer" className="ml-transform-bottom">
          <span>
            Illustrative flow · your actual progress comes from practice and saved recordings
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenWorkspace}>
            Start practicing <ChevronRight size={15} aria-hidden="true" />
          </button>
        </PanelRow>
      </Panel>
    </section>
  );
}
