import React from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

// Lightweight, original Motion-based equivalents of the requested
// Split Text, Animated Content and Magnet effects. No premium assets or dependencies.
export function SplitText({ text, className = '' }) {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  return (
    <span className={'ml-split-text ' + className} role="text" aria-label={text}>
      {words.map((word, index) => (
        <span className="ml-split-word" key={word + index} aria-hidden="true">
          <motion.span
            className="ml-split-word-inner"
            initial={reduced ? false : { opacity: 0, y: '75%', filter: 'blur(5px)' }}
            animate={{ opacity: 1, y: '0%', filter: 'blur(0px)' }}
            transition={{
              duration: reduced ? 0 : 0.65,
              delay: reduced ? 0 : 0.1 + index * 0.095,
              ease: [0.2, 0.85, 0.2, 1],
            }}
          >
            {word}
          </motion.span>
          {index < words.length - 1 && '\u00a0'}
        </span>
      ))}
    </span>
  );
}

export function AnimatedContent({ children, className = '', delay = 0, ...rest }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 19 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: reduced ? 0 : 0.52,
        delay: reduced ? 0 : delay,
        ease: [0.2, 0.85, 0.2, 1],
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function Magnet({ children, className = '' }) {
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 220, damping: 23, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 220, damping: 23, mass: 0.5 });

  const handleMove = (event) => {
    if (reduced || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
    rawX.set(dx * 12);
    rawY.set(dy * 9);
  };
  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };
  return (
    <motion.div
      className={'ml-magnet ' + className}
      style={reduced ? undefined : { x, y }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}

const strands = Array.from({ length: 9 }, (_, index) => ({
  index,
  y: 28 + index * 17,
  amplitude: 22 + (index % 4) * 6,
}));

// A motion-efficient SVG voice field; deliberately avoids expensive WebGL shaders.
export function VoiceStrands() {
  const reduced = useReducedMotion();
  return (
    <div className="ml-voice-strands" aria-hidden="true">
      <div className="ml-strands-glow" />
      <svg viewBox="0 0 460 210" role="presentation" focusable="false" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ml-voice-strand-stroke" x1="0" x2="1">
            <stop offset="0%" stopColor="#8166ba" stopOpacity="0" />
            <stop offset="33%" stopColor="#a878d4" stopOpacity=".65" />
            <stop offset="62%" stopColor="#f09fc9" stopOpacity=".9" />
            <stop offset="100%" stopColor="#d970a8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {strands.map(({ index, y, amplitude }) => (
          <motion.path
            key={index}
            d={`M -25 ${y} C 70 ${y - amplitude} 110 ${y + amplitude} 196 ${y} S 349 ${y - amplitude} 485 ${y}`}
            fill="none"
            stroke="url(#ml-voice-strand-stroke)"
            strokeWidth={index === 4 ? 1.8 : 1}
            opacity={0.26 + (index % 4) * 0.13}
            animate={reduced ? undefined : {
              x: [0, -10, 9, 0],
              y: [0, 7 - index, -5 + index, 0],
            }}
            transition={reduced ? undefined : {
              duration: 6.2 + index * 0.45,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
