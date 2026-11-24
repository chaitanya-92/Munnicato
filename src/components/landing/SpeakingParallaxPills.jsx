import { Panel, PanelRow, PanelLabel } from '../ui/Panel.jsx';
import React, { useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, Headphones, Mic2, Target } from 'lucide-react';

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

function ParallaxSkill({ skill, index, selected, onSelect, x, y, reducedMotion }) {
  const shiftX = useTransform(x, (value) => (reducedMotion ? 0 : value * skill.depth));
  const shiftY = useTransform(y, (value) => (reducedMotion ? 0 : value * skill.depth));
  return (
    <motion.button
      type="button"
      className={
        'btn ml-parallax-pill ml-parallax-pill-' + (index + 1) + (selected ? ' is-selected' : '')
      }
      aria-pressed={selected}
      aria-label={'Explore ' + skill.title}
      onClick={onSelect}
      style={{ x: shiftX, y: shiftY, rotate: skill.angle }}
      initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : index * 0.08 }}
      whileHover={reducedMotion ? undefined : { scale: 1.065, transition: { duration: 0.17 } }}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
    >
      <span className="ml-parallax-pill-dot" /> {skill.title}
    </motion.button>
  );
}

// Original parallax-pills arrangement: no licensed React Bits Pro code or assets.
export default function SpeakingParallaxPills({ onOpenWorkspace }) {
  const reducedMotion = useReducedMotion();
  const motionX = useMotionValue(0);
  const motionY = useMotionValue(0);
  const x = useSpring(motionX, { stiffness: 75, damping: 18, mass: 0.65 });
  const y = useSpring(motionY, { stiffness: 75, damping: 18, mass: 0.65 });
  const [selected, setSelected] = useState(0);
  const current = skills[selected];
  const onPointerMove = (event) => {
    if (reducedMotion || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    motionX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 74);
    motionY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 56);
  };
  const resetPosition = () => {
    motionX.set(0);
    motionY.set(0);
  };
  return (
    <Panel className="ml-parallax-widget">
      <PanelRow part="header" className="ml-parallax-heading">
        <PanelLabel icon={Target} iconSize={15}>SKILLS IN MOTION</PanelLabel>
        <small>SELECT ANY SKILL</small>
      </PanelRow>
      <div
        className="ml-parallax-stage"
        role="group"
        aria-label="Communication skills to explore"
        onPointerMove={onPointerMove}
        onPointerLeave={resetPosition}
      >
        <div className="ml-parallax-glow" aria-hidden="true" />
        {skills.map((skill, index) => (
          <ParallaxSkill
            key={skill.id}
            skill={skill}
            index={index}
            selected={selected === index}
            onSelect={() => setSelected(index)}
            x={x}
            y={y}
            reducedMotion={reducedMotion}
          />
        ))}
        <div className="ml-parallax-stage-footer" aria-hidden="true">
          <span className="ml-parallax-stage-mark">YOUR WORDS. MORE IMPACT.</span>
          <span>06 / SPEAKING SKILLS</span>
        </div>
      </div>
      <PanelRow part="detail" className="ml-parallax-info">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            className="ml-parallax-description"
            initial={reducedMotion ? false : { opacity: 0, y: 9 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.22 }}
          >
            <div className="ml-parallax-info-top">
              <span>
                <Headphones size={14} aria-hidden="true" /> {current.short}
              </span>
              <span>0{selected + 1} / 06</span>
            </div>
            <strong>{current.title}</strong>
            <p>{current.detail}</p>
            <small>
              <Mic2 size={14} aria-hidden="true" /> Try this: {current.practice}
            </small>
          </motion.div>
        </AnimatePresence>
        <button
          type="button"
          onClick={onOpenWorkspace}
          className="btn btn-outline btn-sm ml-parallax-practice"
        >
          Practice this <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </PanelRow>
    </Panel>
  );
}
