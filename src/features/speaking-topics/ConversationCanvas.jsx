import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Bookmark, Clock3, Compass, Focus } from 'lucide-react';
import { NO_MOTION, SPRING } from './atlasUtils.js';
function ConversationCanvas({
  current,
  dailyId,
  saved,
  onSaved,
  onPractice,
  onFocus,
  reduced,
  focusOpen,
  focusButtonRef,
}) {
  if (!current) {
    return (
      <div className="atlas-canvas atlas-canvas-empty">
        <Compass size={29} aria-hidden="true" />
        <h2>No conversations found.</h2>
        <p>Change your filters or search to continue exploring.</p>
      </div>
    );
  }
  if (focusOpen) return <div className="atlas-canvas-placeholder" aria-hidden="true" />;
  return (
    <motion.article
      className="atlas-canvas"
      layoutId="atlas-focus-canvas"
      transition={reduced ? NO_MOTION : SPRING}
      aria-label="Selected conversation"
    >
      <div className="atlas-canvas-top">
        <span className="atlas-eyebrow">THE CONVERSATION / 02</span>
        <span className="atlas-canvas-duration">
          <Clock3 size={14} aria-hidden="true" /> 05 MIN
        </span>
      </div>
      <motion.div
        key={current.id}
        className="atlas-canvas-body"
        initial={reduced ? false : { opacity: 0, y: 9 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
        transition={reduced ? NO_MOTION : { duration: 0.22 }}
      >
        <div className="atlas-canvas-meta">
          <span>{current.category}</span>
          <span className="atlas-meta-dot" aria-hidden="true" />
          <span>{current.difficulty}</span>
          {current.id === dailyId && <span className="atlas-daily-word">Today’s pick</span>}
        </div>
        <h2>{current.title}</h2>
        <p className="atlas-canvas-description">
          Take a position, tell a story, or explore both sides. Your perspective is the starting
          point.
        </p>
      </motion.div>
      <div className="atlas-canvas-bottom">
        <div className="atlas-canvas-rule" aria-hidden="true">
          <span />
        </div>
        <p>
          <span>01</span> Think it through <span>02</span> Say it aloud <span>03</span> Reflect
        </p>
        <div className="atlas-canvas-actions">
          <button
            className="btn btn-primary atlas-practice-btn"
            type="button"
            onClick={() => onPractice(current)}
          >
            Start speaking <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button className="atlas-focus-btn" ref={focusButtonRef} type="button" onClick={onFocus}>
            <Focus size={16} aria-hidden="true" /> Focus view
          </button>
          <button
            className={'atlas-bookmark' + (saved ? ' is-saved' : '')}
            type="button"
            aria-label={saved ? 'Remove saved topic' : 'Save topic'}
            aria-pressed={saved}
            onClick={() => onSaved(current.id)}
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}


export default React.memo(ConversationCanvas);
