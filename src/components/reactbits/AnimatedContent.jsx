import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Scroll-reveal wrapper inspired by React Bits Animated Content.
// Motion is already in the project; no additional animation runtime.
export default function AnimatedContent({
  children,
  className = '',
  distance = 22,
  delay = 0,
  once = true,
  ...rest
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.58, delay: reduced ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
