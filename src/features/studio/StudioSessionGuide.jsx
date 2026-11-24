import QuestionWall from '../question-academy/QuestionWall.jsx';
import React, { memo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AudioLines,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Headphones,
  Lightbulb,
  Mic2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { clock } from '../../lib/format.js';

const guideStages = [
  { title: 'Prepare', subtitle: 'Choose a focus', icon: Lightbulb },
  { title: 'Record', subtitle: 'Speak naturally', icon: Mic2 },
  { title: 'Reflect', subtitle: 'Replay and improve', icon: Headphones },
];

/** Quiet reference panel; recording timer ticks do not re-render its content. */
function StudioSessionGuide({
  guideOpen,
  reduced,
  changeGuide,
  speakingTopic,
  topic,
  practiceMode,
  guideTitle,
  guidePrompt,
  duration,
  stageIndex,
  onChooseQuestion,
}) {
  const [showQuestions, setShowQuestions] = useState(false);
  return (
    <AnimatePresence initial={false}>
      {guideOpen && (
        <motion.aside
          key="studio-guide"
          id="studio-session-guide"
          className="studio-session-guide"
          aria-label="Practice session guide"
          initial={reduced ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
          transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
        >
          <div className="studio-guide-heading">
            <span className="studio-guide-icon">
              <Lightbulb size={18} />
            </span>
            <div>
              <span className="studio-overline">SESSION GUIDE</span>
              <h2>Your speaking focus</h2>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-square studio-guide-close"
              onClick={() => changeGuide(false)}
              aria-label="Close session guide"
              title="Close session guide"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="studio-guide-topic">
            <span className="studio-guide-eyebrow">
              {speakingTopic
                ? 'SELECTED SPEAKING TOPIC'
                : topic || practiceMode?.id !== 'free'
                  ? 'COACHING EXERCISE'
                  : 'FREE PRACTICE'}
            </span>
            <h3>{guideTitle}</h3>
            <p>{guidePrompt}</p>
          </div>
          <div className="studio-guide-duration">
            <Clock3 size={16} />
            <span>Practice target</span>
            <strong>{clock(duration)}</strong>
          </div>
          <div className="studio-guide-divider" />
          <div className="studio-guide-steps-heading">YOUR PRACTICE FLOW</div>
          <ol className="studio-guide-steps">
            {guideStages.map(({ title, subtitle, icon: Icon }, index) => (
              <li
                key={title}
                className={
                  'studio-guide-step' +
                  (stageIndex === index ? ' is-current' : '') +
                  (stageIndex > index ? ' is-complete' : '')
                }
              >
                <span className="studio-guide-step-icon">
                  {stageIndex > index ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{subtitle}</small>
                </span>
                {stageIndex === index && (
                  <ChevronRight size={15} className="studio-guide-step-pointer" />
                )}
              </li>
            ))}
          </ol>
          {stageIndex === 0 && onChooseQuestion && <><button type="button" className="btn btn-outline btn-sm" onClick={() => setShowQuestions(v => !v)} aria-expanded={showQuestions}>{showQuestions ? "Hide practice questions" : "Choose a practice question"}</button>{showQuestions && <QuestionWall compact onSelect={q => { setShowQuestions(false); onChooseQuestion(q); }} />}</>}
          <div className="studio-guide-tip">
            <AudioLines size={15} />
            <p>
              Focus on one improvement at a time. Small, deliberate repetitions build confidence.
            </p>
          </div>
          <div className="studio-guide-privacy">
            <ShieldCheck size={15} />
            <span>Private by design · Save only when ready</span>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
export default memo(StudioSessionGuide);
