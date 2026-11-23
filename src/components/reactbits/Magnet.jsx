import React from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

// Magnet effect, bounded to 9px to keep the primary CTA predictable.
export default function Magnet({ children, className = '', maxOffset = 9 }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 230, damping: 20 });
  const springY = useSpring(y, { stiffness: 230, damping: 20 });

  function move(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) * .18;
    const dy = (event.clientY - (rect.top + rect.height / 2)) * .18;
    x.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    y.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  }
  function reset() { x.set(0); y.set(0); }
  return (
    <motion.span
      className={'ml-magnet ' + className}
      style={reduced ? undefined : { x: springX, y: springY }}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </motion.span>
  );
}
