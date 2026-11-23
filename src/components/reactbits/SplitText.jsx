import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Lightweight word-by-word Split Text, scoped to the landing hero.
// No extra GSAP dependency; text stays available to screen readers.
export default function SplitText({ text, className = '', delay = 0 }) {
  const reducedMotion = useReducedMotion();
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <span className="ml-split-word" aria-hidden="true" key={index}>
          <motion.span
            initial={reducedMotion ? false : { y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.65,
              delay: reducedMotion ? 0 : delay + index * 0.095,
              ease: [0.2, 1, 0.3, 1],
            }}
          >
            {word}
          </motion.span>
          {index !== words.length - 1 ? '\u00a0' : null}
        </span>
      ))}
    </span>
  );
}
