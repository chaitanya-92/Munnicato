import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bookmark, X } from 'lucide-react';
import { NO_MOTION, SPRING } from './atlasUtils.js';
function FocusOverlay({ current, saved, onSaved, onPractice, onClose, reduced, closeRef }) {
  const dialogRef = useRef(null);
  const cardRef = useRef(null);
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cardRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab') return;
      const nodes = Array.from(dialogRef.current?.querySelectorAll('button:not([disabled])') || []);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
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
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return createPortal(
    <motion.div
      className="atlas-focus-overlay"
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reduced ? NO_MOTION : { duration: 0.21 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className="atlas-focus-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Focused conversation"
        layoutId="atlas-focus-canvas"
        transition={reduced ? NO_MOTION : SPRING}
      >
        <div className="atlas-focus-top">
          <span className="atlas-eyebrow">A CONVERSATION WORTH EXPLORING</span>
          <button
            type="button"
            ref={cardRef}
            className="atlas-focus-close"
            onClick={onClose}
            aria-label="Close focus view"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="atlas-focus-content">
          <p className="atlas-focus-meta">
            {current.category} / {current.difficulty} / FIVE MINUTES
          </p>
          <h2>{current.title}</h2>
          <p>You don't need a perfect answer. Give yourself room to discover what you think.</p>
        </div>
        <div className="atlas-focus-actions">
          <button className="btn btn-primary" type="button" onClick={() => onPractice(current)}>
            Start a five-minute conversation <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="atlas-focus-save"
            onClick={() => onSaved(current.id)}
            aria-pressed={saved}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />{' '}
            {saved ? 'Saved' : 'Save for later'}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}


export default FocusOverlay;
