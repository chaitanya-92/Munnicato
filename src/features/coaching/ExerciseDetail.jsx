import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, Eye, Headphones, Mic2, Target, Video, X } from 'lucide-react';
import { COACH_SKILL_ICONS, COACH_SPRING } from './coachingUi.js';
function ExerciseDetail({ exercise, onClose, onRecord, reduced }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const Icon = COACH_SKILL_ICONS[exercise.skill] || Target;
  useEffect(() => {
    const prior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab') return;
      const nodes = [...(panelRef.current?.querySelectorAll('button:not([disabled])') || [])];
      if (!nodes.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prior;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return createPortal(
    <motion.div
      className="coaching-focus-overlay"
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.22 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={'Coach ' + exercise.label}
        layoutId={'coaching-exercise-' + exercise.id}
        transition={reduced ? { duration: 0 } : COACH_SPRING}
        className="coaching-focus-workspace"
      >
        <div className="coaching-focus-head">
          <span className="coaching-kicker">COACHING STUDIO / FOCUSED PRACTICE</span>
          <button
            ref={closeRef}
            type="button"
            className="coaching-icon-action"
            aria-label="Return to exercise catalog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div className="coaching-focus-content">
          <span className="coaching-exercise-tag">
            <Icon size={18} />
            {exercise.skill}
          </span>
          <h2>
            {exercise.label}
            <em>.</em>
          </h2>
          <p className="coaching-focus-lead">
            Build one deliberate speaking skill with a focused five-minute session.
          </p>
          <div className="coaching-focus-brief">
            <div>
              <span>01 / YOUR OBJECTIVE</span>
              <h3>{exercise.skill}</h3>
              <p>
                Practise the skill described in the exercise instructions. Focus on one improvement
                at a time.
              </p>
            </div>
            <div>
              <span>02 / YOUR INSTRUCTIONS</span>
              <h3>What to do</h3>
              <p>{exercise.prompt}</p>
            </div>
          </div>
          <div className="coaching-focus-flow">
            <div>
              <Mic2 size={18} />
              <strong>Record</strong>
              <small>Five-minute take</small>
            </div>
            <ChevronRight size={16} />
            <div>
              <Eye size={18} />
              <strong>Review</strong>
              <small>Replay locally</small>
            </div>
            <ChevronRight size={16} />
            <div>
              <Target size={18} />
              <strong>Improve</strong>
              <small>Repeat with intent</small>
            </div>
          </div>
          <div className="coaching-focus-footer">
            <div>
              <span className="coaching-kicker">CHOOSE YOUR SESSION</span>
              <p>Both actions use your existing private recorder.</p>
            </div>
            <div className="coaching-record-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onRecord(exercise, 'video')}
              >
                <Video size={16} /> Record video
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onRecord(exercise, 'audio')}
              >
                <Headphones size={16} /> Record audio
              </button>
            </div>
          </div>
          <button type="button" className="btn btn-outline coaching-back-link" onClick={onClose}>
            <ArrowLeft size={16} /> Back to training catalog
          </button>
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  );
}

export default ExerciseDetail;
