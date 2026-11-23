import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight, AudioLines, BookOpen, CheckCheck,
  GraduationCap, Lightbulb, Mic2, Sparkles, TrendingUp, Video,
} from 'lucide-react';

const features = [
  {
    id: 'studio', label: 'Video Studio', icon: Video, size: 'wide',
    heading: 'See how you speak.',
    copy: 'Record a private take. Watch your delivery, not just your words.',
  },
  {
    id: 'voice', label: 'Voice Recorder', icon: Mic2,
    heading: 'Practice by voice.',
    copy: 'Work on pace and clarity without turning on your camera.',
  },
  {
    id: 'coach', label: 'Focused Coach', icon: GraduationCap,
    heading: 'One focus at a time.',
    copy: 'Choose a practical drill and improve intentionally.',
  },
  {
    id: 'vocabulary', label: 'Daily Vocabulary', icon: BookOpen,
    heading: 'Build your words.',
    copy: 'Listen, learn and use new vocabulary in your own sentences.',
  },
  {
    id: 'topics', label: 'Speaking Topics', icon: Lightbulb,
    heading: 'Never run out of ideas.',
    copy: 'Find an interesting topic and talk freely for five minutes.',
  },
  {
    id: 'insights', label: 'Progress & Insights', icon: TrendingUp, size: 'wide',
    heading: 'Notice your growth.',
    copy: 'Reflect on recordings and build a repeatable speaking habit.',
  },
];

function BentoArtwork({ id }) {
  if (id === 'studio') return (
    <div className="ml-bento-studio-visual" aria-hidden="true">
      <div className="ml-bento-camera-frame">
        <span className="ml-bento-record-dot">● REC</span>
        <div className="ml-bento-camera-orb"><AudioLines size={45} strokeWidth={1.15} /></div>
        <span className="ml-bento-camera-caption">YOUR NEXT TAKE</span>
      </div>
      <div className="ml-bento-studio-bubble"><CheckCheck size={13} /> Session ready</div>
    </div>
  );
  if (id === 'voice') return (
    <div className="ml-bento-wave" aria-hidden="true">
      {Array.from({ length: 19 }, (_, n) => (
        <i key={n} style={{ '--height': 9 + ((n * 17) % 33) + 'px', '--delay': -n * .08 + 's' }} />
      ))}
    </div>
  );
  if (id === 'coach') return (
    <div className="ml-bento-coach-art" aria-hidden="true">
      <span><CheckCheck size={14} /> Choose a focus</span>
      <span><AudioLines size={14} /> Repeat a drill</span>
      <span><Sparkles size={14} /> Notice the change</span>
    </div>
  );
  if (id === 'vocabulary') return (
    <div className="ml-bento-word-art" aria-hidden="true">
      <span>Clarity</span><small>clear, easy to understand</small>
    </div>
  );
  if (id === 'topics') return (
    <div className="ml-bento-topic-art" aria-hidden="true">
      <span>What makes a conversation memorable?</span>
      <small>5-minute topic · Everyday</small>
    </div>
  );
  return (
    <div className="ml-bento-insight-art" aria-hidden="true">
      <div className="ml-bento-insight-header"><span>YOUR PRACTICE</span><AudioLines size={15} /></div>
      <svg viewBox="0 0 320 90" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ml-bento-chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e58abf" stopOpacity=".29" />
            <stop offset="100%" stopColor="#e58abf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 74 C35 76 47 60 67 66 S104 48 130 52 S167 35 189 42 S244 22 265 29 S292 12 320 15 L320 90 L0 90Z" fill="url(#ml-bento-chart-fill)" />
        <path d="M0 74 C35 76 47 60 67 66 S104 48 130 52 S167 35 189 42 S244 22 265 29 S292 12 320 15" fill="none" stroke="#eab0d1" strokeWidth="2.3" />
      </svg>
      <span className="ml-bento-chart-note">Illustrative practice trend · no scores</span>
    </div>
  );
}

export default function MagicFeatureBento({ onOpenFeature }) {
  const reduced = useReducedMotion();
  const trackPointer = (event) => {
    if (reduced || event.pointerType === 'touch') return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--spot-x', (event.clientX - rect.left) + 'px');
    target.style.setProperty('--spot-y', (event.clientY - rect.top) + 'px');
  };
  return (
    <div className="ml-magic-bento" role="group" aria-label="Explore Munnicato features">
      {features.map(({ id, label, icon: Icon, size, heading, copy }, index) => (
        <motion.button
          type="button"
          key={id}
          className={'ml-bento-card' + (size ? ' ml-bento-card--' + size : '') + ' ml-bento-card--' + id}
          aria-label={'Open ' + label}
          onClick={() => onOpenFeature(id)}
          onPointerMove={trackPointer}
          initial={reduced ? false : { opacity: 0, y: 23 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: .2 }}
          transition={{ duration: reduced ? 0 : .48, delay: reduced ? 0 : (index % 3) * .08 }}
          whileTap={reduced ? undefined : { scale: .988 }}
        >
          <div className="ml-bento-card-heading">
            <span><Icon size={17} aria-hidden="true" /> {label}</span>
            <ArrowUpRight size={17} className="ml-bento-open" aria-hidden="true" />
          </div>
          <BentoArtwork id={id} />
          <div className="ml-bento-card-copy">
            <h3>{heading}</h3>
            <p>{copy}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
