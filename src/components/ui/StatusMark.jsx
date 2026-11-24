import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import '../../styles/shared-controls.css';

/** React Bits Status Mark-style glyph, driven ONLY by real workflow state. */
export default function StatusMark({ status = 'idle', label, className = '' }) {
  const reduced = useReducedMotion();
  const busy = status === 'processing';
  const success = status === 'success';
  const error = status === 'error';
  return (
    <span
      className={'muni-status-mark is-' + status + ' ' + className}
      role="status"
      aria-label={label || status}
    >
      <motion.svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <motion.circle
          cx="12"
          cy="12"
          r="9"
          strokeDasharray={busy ? '24 35' : '57 0'}
          animate={busy && !reduced ? { rotate: 360 } : { rotate: 0 }}
          transition={
            busy && !reduced
              ? { duration: 1.2, ease: 'linear', repeat: Infinity }
              : { duration: 0.2 }
          }
          style={{ transformOrigin: '12px 12px' }}
        />
        {success && (
          <motion.path
            d="m7 12 3.5 3.5L17 9"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.24 }}
          />
        )}
        {error && (
          <>
            <path d="M12 7v6" />
            <circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none" />
          </>
        )}
        {!busy && !success && !error && (
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        )}
      </motion.svg>
      {label && <span>{label}</span>}
    </span>
  );
}
