import React, { useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Headphones, Lightbulb, Mic2, RotateCcw } from 'lucide-react';
import { useRef } from 'react';

const stages = [
  { title: 'Choose', icon: Lightbulb, caption: 'Pick a prompt or focus', detail: 'Begin with a topic, a short coaching exercise, or simply something on your mind.' },
  { title: 'Speak', icon: Mic2, caption: 'Record your response', detail: 'Take five minutes to express an idea with voice only or with your camera.' },
  { title: 'Reflect', icon: Headphones, caption: 'Listen back and observe', detail: 'Notice what felt clear and what needs another attempt. AI feedback is optional.' },
  { title: 'Improve', icon: RotateCcw, caption: 'Practice with intention', detail: 'Make one small adjustment and try again. Your voice gets stronger through repetition.' },
];

export default function CommunicationJourney({ onOpenWorkspace }) {
  const reduced = useReducedMotion();
  const root = useRef(null);
  const visible = useInView(root, { once: true, amount: .2 });
  const [selected, setSelected] = useState(0);
  return (
    <section id="landing-pipeline" className="ml-journey ml-compact-pipeline" ref={root}
      aria-labelledby="ml-journey-title">
      <div className="ml-journey-inner">
        <div className="ml-journey-title">
          <span className="ml-kicker">HOW IT WORKS</span>
          <h2 id="ml-journey-title">Four steps to a <em>clearer voice.</em></h2>
          <p>A focused practice loop you can return to, without complex routines.</p>
        </div>
        <div className="ml-journey-stages" role="group" aria-label="The four stages of speaking practice">
          {stages.map(({ title, icon: Icon, caption }, i) => (
            <React.Fragment key={title}>
              <motion.button type="button" className={'ml-journey-step' + (selected === i ? ' is-selected' : '')}
                aria-pressed={selected === i} aria-label={title + ': ' + caption}
                onClick={() => setSelected(i)}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={visible ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: reduced ? 0 : .42, delay: reduced ? 0 : .15 * i }}
              >
                <span className="ml-journey-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="ml-journey-step-text"><strong>{title}</strong><small>{caption}</small></span>
                {selected === i && <CheckCircle2 size={14} className="ml-journey-selected" aria-hidden="true" />}
              </motion.button>
              {i < stages.length - 1 && (
                <span className="ml-journey-connector" aria-hidden="true">
                  <motion.span className="ml-journey-connector-beam" initial={{ scaleX: 0 }}
                    animate={visible ? { scaleX: 1 } : undefined}
                    transition={{ duration: reduced ? 0 : .5, delay: reduced ? 0 : .25 + i * .17 }}
                  />
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="ml-journey-bottom">
          <AnimatePresence initial={false} mode="wait">
            <motion.p key={selected}
              initial={reduced ? false : { opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -9 }}
              transition={{ duration: reduced ? 0 : .22 }}
              aria-live="polite"
            >
              <strong>{stages[selected].title}:</strong> {stages[selected].detail}
            </motion.p>
          </AnimatePresence>
          <button type="button" className="btn btn-outline btn-sm ml-journey-action"
            onClick={onOpenWorkspace}>Try a session <ArrowRight size={15} aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  );
}
