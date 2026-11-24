import { AnimatedSegmentedControl } from '../../components/motion/PremiumMotion.jsx';
import React, { memo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MASTERY_STAGES } from '../../config/coaching.js';
import StoryBank from '../../components/StoryBank.jsx';

/** Resource navigation owns its state. Story Bank mounts only when selected,
 * preserving the existing API and dedicated recording handoff.
 */
function CoachingResources({ connected, onPractice, reduced }) {
  const [secondary, setSecondary] = useState('Story Bank');
  return (
    <section className="coaching-resource-section" aria-label="Coaching resources">
      <AnimatedSegmentedControl className="coaching-resource-tabs" ariaLabel="Coaching resources" items={['Story Bank','Mastery Roadmap'].map(value=>({value,label:value}))} value={secondary} onChange={setSecondary} activeClassName="is-active" rounded={false}/>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={secondary}
          initial={reduced ? false : { opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.19 }}
        >
          {secondary === 'Story Bank' ? (
            <StoryBank connected={connected} onPractice={onPractice} />
          ) : (
            <div className="coaching-mastery">
              <div>
                <span className="coaching-kicker">YOUR TRAINING JOURNEY</span>
                <h2>Seven practice stages.</h2>
                <p>
                  These stages describe available areas of practice—not automatic certifications or
                  inferred mastery.
                </p>
              </div>
              <ol>
                {MASTERY_STAGES.map((name, index) => (
                  <li key={name}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <strong>{name}</strong>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
export default memo(CoachingResources);
