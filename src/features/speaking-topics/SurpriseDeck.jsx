import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Shuffle } from 'lucide-react';
import { NO_MOTION, SPRING } from './atlasUtils.js';
function SurpriseDeck({ onSurprise, disabled, nonce, reduced }) {
  return (
    <motion.button
      type="button"
      className="atlas-surprise"
      onClick={onSurprise}
      disabled={disabled}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      aria-label="Surprise me with a random conversation"
    >
      <span className="atlas-surprise-visual" aria-hidden="true">
        <motion.span
          animate={{ rotate: nonce % 2 ? -8 : -5, x: nonce % 2 ? -1 : 1 }}
          transition={reduced ? NO_MOTION : SPRING}
        />
        <motion.span
          animate={{ rotate: nonce % 2 ? 6 : 4, x: nonce % 2 ? 2 : -2 }}
          transition={reduced ? NO_MOTION : SPRING}
        />
        <motion.span
          key={nonce}
          initial={reduced ? false : { rotate: -8, y: -7 }}
          animate={{ rotate: 0, y: 0 }}
          transition={reduced ? NO_MOTION : SPRING}
        >
          <Shuffle size={18} />
        </motion.span>
      </span>
      <span className="atlas-surprise-copy">
        <strong>Surprise me</strong>
        <small>Pick another question at random</small>
      </span>
      <ArrowRight size={17} className="atlas-surprise-arrow" aria-hidden="true" />
    </motion.button>
  );
}


export default React.memo(SurpriseDeck);
