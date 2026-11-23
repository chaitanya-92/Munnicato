import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Headphones, Mic2, Target } from 'lucide-react';
import { SlidingIndicator } from '../motion/PremiumMotion.jsx';

const skills = [
  {
    id: 'hook',
    title: 'A strong opening',
    short: 'HOOK',
    detail: 'Begin with one interesting idea or question that gives people a reason to listen.',
    practice: 'Start a story with a single sentence that creates curiosity.',
    angle: '-5deg',
    depth: 0.12,
  },
  {
    id: 'pauses',
    title: 'Intentional pauses',
    short: 'PAUSES',
    detail: 'Give important phrases room to land. A deliberate silence can make a point clearer.',
    practice: 'After every complete thought, leave a short, purposeful pause.',
    angle: '4deg',
    depth: -0.17,
  },
  {
    id: 'expression',
    title: 'Expression',
    short: 'EXPRESSION',
    detail: 'Use a natural change in pitch and emphasis to make your meaning easy to follow.',
    practice: 'Say the same sentence twice, changing where you place the emphasis.',
    angle: '6deg',
    depth: 0.19,
  },
  {
    id: 'story',
    title: 'Story structure',
    short: 'STORY ARC',
    detail: 'Give a moment a beginning, a turning point and a memorable takeaway.',
    practice: 'Tell a 60-second story in three clear parts.',
    angle: '-4deg',
    depth: -0.1,
  },
  {
    id: 'questions',
    title: 'Better questions',
    short: 'CURIOSITY',
    detail: 'Ask something that invites a thoughtful answer instead of just a yes or no.',
    practice: 'Replace one closed question with an open-ended follow-up.',
    angle: '3deg',
    depth: 0.14,
  },
  {
    id: 'closing',
    title: 'A memorable close',
    short: 'CLOSE',
    detail: 'Leave listeners with the idea you most want them to remember.',
    practice: 'Finish your message with one concise takeaway.',
    angle: '-6deg',
    depth: -0.15,
  },
];


/** A calm connected skill selector — no parallax, random glow or 3D tilt. */
export default function SpeakingParallaxPills({ onOpenWorkspace }) {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(null);
  const current = skills[selected];

  return (
    <div className="ml-parallax-widget ml-skill-selector">
      <div className="ml-parallax-heading">
        <span><Target size={15} aria-hidden="true" /> SPEAKING SKILLS</span>
        <small>CHOOSE A PRACTICE AREA</small>
      </div>
      <LayoutGroup id="munnicato-speaking-skills">
        <div
          className="ml-parallax-stage"
          role="group"
          aria-label="Communication skills to explore"
          onPointerLeave={() => setHovered(null)}
        >
          {skills.map((skill, index) => (
            <button
              key={skill.id}
              type="button"
              className={'btn ml-parallax-pill motion-pill-item' + (index === selected ? ' is-selected' : '')}
              aria-pressed={index === selected}
              aria-label={'Explore ' + skill.title}
              onClick={() => setSelected(index)}
              onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(index); }}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
            >
              <SlidingIndicator active={selected === index} hovered={hovered === index} rounded={false} />
              <span className="motion-pill-content">
                <span className="ml-parallax-pill-dot" aria-hidden="true" />{skill.title}
              </span>
            </button>
          ))}
          <div className="ml-parallax-stage-footer" aria-hidden="true">
            <span className="ml-parallax-stage-mark">YOUR WORDS. MORE IMPACT.</span>
            <span>SIX CORE SKILLS</span>
          </div>
        </div>
      </LayoutGroup>
      <div className="ml-parallax-info">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            className="ml-parallax-description"
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.22 }}
          >
            <div className="ml-parallax-info-top">
              <span><Headphones size={14} aria-hidden="true" /> {current.short}</span>
              <span>0{selected + 1} / 06</span>
            </div>
            <strong>{current.title}</strong>
            <p>{current.detail}</p>
            <small><Mic2 size={14} aria-hidden="true" /> Try this: {current.practice}</small>
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={onOpenWorkspace} className="btn btn-outline btn-sm ml-parallax-practice">
          Practice this <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
