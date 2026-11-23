import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, AudioLines, Mic2, Play, Target } from 'lucide-react';

const destinations = ['studio', 'voice', 'coach', 'vocabulary', 'topics', 'insights'];
const featureLabels = [
  'ON CAMERA',
  'VOICE PRACTICE',
  'GUIDED COACHING',
  'LANGUAGE',
  'CONVERSATIONS',
  'PROGRESS',
];

function BentoVisual({ index }) {
  switch (index) {
    case 0:
      return (
        <div className="ml-bento-video" aria-hidden="true">
          <span className="ml-bento-video-badge">
            <span /> PRIVATE PRACTICE
          </span>
          <div className="ml-bento-video-center">
            <Mic2 size={24} />
            <span>Record your next idea</span>
          </div>
          <span className="ml-bento-video-play">
            <Play size={12} fill="currentColor" /> Video or audio
          </span>
        </div>
      );
    case 1:
      return (
        <div className="ml-bento-wave" aria-hidden="true">
          <span className="ml-bento-mini-label">
            <AudioLines size={13} /> FIND YOUR RHYTHM
          </span>
          <div className="ml-bento-wave-bars">
            {Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: 11 + ((i * 13 + (i % 4) * 9) % 38) + 'px',
                  animationDelay: -(i * 0.06) + 's',
                }}
              />
            ))}
          </div>
        </div>
      );
    case 2:
      return (
        <div className="ml-bento-target" aria-hidden="true">
          <i />
          <i />
          <i />
          <Target size={22} />
        </div>
      );
    case 3:
      return (
        <div className="ml-bento-words" aria-hidden="true">
          <span>
            clarity <small>/klair-uh-tee/</small>
          </span>
          <span>
            articulate <small>verb</small>
          </span>
          <span>
            presence <small>noun</small>
          </span>
        </div>
      );
    case 4:
      return (
        <div className="ml-bento-prompts" aria-hidden="true">
          <span>What inspired you today?</span>
          <span>Explain an idea clearly.</span>
          <span>Tell a memorable story.</span>
        </div>
      );
    default:
      return (
        <div className="ml-bento-chart" aria-hidden="true">
          <svg viewBox="0 0 260 86" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ml-bento-line" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#ea91c1" />
                <stop offset="1" stopColor="#a89bf3" />
              </linearGradient>
            </defs>
            <path
              d="M2 75 C28 65 33 68 53 53 S83 69 106 43 S137 48 165 25 S203 43 230 10 L258 5"
              fill="none"
              stroke="url(#ml-bento-line)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <span>Small steps, visible progress</span>
        </div>
      );
  }
}

export default function MagicBentoGrid({ items, onOpenDestination }) {
  const reduced = useReducedMotion();
  const updateLight = (event) => {
    if (event.pointerType === 'touch') return;
    const rectangle = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--ml-spot-x', event.clientX - rectangle.left + 'px');
    event.currentTarget.style.setProperty('--ml-spot-y', event.clientY - rectangle.top + 'px');
  };
  return (
    <div className="ml-bento-grid" aria-label="Munnicato platform features">
      {items.map(({ icon: Icon, heading, text }, index) => (
        <motion.button
          key={heading}
          type="button"
          className={
            'ml-bento-card ml-bento-card-' +
            (index + 1) +
            (index === 0 || index === 5 ? ' ml-bento-wide' : '')
          }
          onClick={() => onOpenDestination(destinations[index])}
          onPointerMove={updateLight}
          onPointerLeave={(event) => {
            event.currentTarget.style.removeProperty('--ml-spot-x');
            event.currentTarget.style.removeProperty('--ml-spot-y');
          }}
          whileHover={undefined}
          whileTap={reduced ? undefined : { scale: 0.992 }}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.055 }}
          aria-label={heading + ': ' + text + ' Open in workspace'}
        >
          <span className="ml-bento-surface">
            <span className="ml-bento-top">
              <span>{featureLabels[index]}</span>
              <Icon size={18} aria-hidden="true" />
            </span>
            <BentoVisual index={index} />
            <span className="ml-bento-copy">
              <strong>{heading}</strong>
              <span>{text}</span>
            </span>
            <span className="ml-bento-arrow" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
