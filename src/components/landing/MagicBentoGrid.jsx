import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import InteractiveDemoPlayer from '../InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../../config/navigationPreviews.js';

export default function MagicBentoGrid({ items, onOpenDestination }) {
  const reduced = useReducedMotion();
  return (
    <div className="ml-bento-grid" aria-label="Munnicato platform features">
      {items.map(({ icon: Icon, heading, text, destination, label }, index) => (
        <motion.button
          key={heading}
          type="button"
          className={
            'ml-bento-card ml-bento-card-' +
            (index + 1) +
            (index === 0 || index === 5 ? ' ml-bento-wide' : '')
          }
          onClick={() => onOpenDestination(destination)}
          whileHover={undefined}
          whileTap={reduced ? undefined : { scale: 0.992 }}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.055 }}
          aria-label={heading + ': ' + text + ' Open in workspace'}
        >
          <span className="ml-bento-surface">
            <span className="ml-bento-top">
              <span>{label}</span>
              <Icon size={18} aria-hidden="true" />
            </span>
            <InteractiveDemoPlayer sample={NAVIGATION_PREVIEWS[destination]} />
            <span className="ml-bento-copy">
              <strong>{heading}</strong>
              <span>{text}</span>
            </span>
            <span className="ml-bento-arrow" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
