import SectionHeading from '../ui/SectionHeading.jsx';
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

export function useReveal(reduced) {
  return {
    initial: reduced ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.16 },
    transition: { duration: reduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] },
  };
}
export function SectionIntro({ overline, title, text, icon: Icon, className = 'ml-section-intro', id, ...props }) {
  return <SectionHeading {...props} id={id} className={className} eyebrowClassName="ml-kicker"
    eyebrow={<>{Icon && <Icon size={15} aria-hidden="true"/>}{overline}</>} title={title} description={text}/>;
}
export function ShowcaseFeature({
  overline,
  title,
  text,
  features,
  children,
  reverse = false,
  id,
  illustrationLabel,
}) {
  const reduced = useReducedMotion();
  const reveal = useReveal(reduced);
  return (
    <section
      id={id}
      className={'ml-feature-row' + (reverse ? ' is-reverse' : '')}
      aria-label={overline}
    >
      <motion.div {...reveal} className="ml-feature-copy">
        <span className="ml-kicker">
          <span className="ml-kicker-line" />
          {overline}
        </span>
        <h2>{title}</h2>
        <p>{text}</p>
        <ul className="ml-feature-list">
          {features.map((point) => (
            <li key={point}>
              <CheckCircle2 size={16} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </motion.div>
      <motion.div {...reveal} className="ml-feature-visual" aria-label={illustrationLabel}>
        {children}
      </motion.div>
    </section>
  );
}
