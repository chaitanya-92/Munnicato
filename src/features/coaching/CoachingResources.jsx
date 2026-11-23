import React, { memo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MASTERY_STAGES } from '../../config/coaching.js';
import StoryBank from '../../components/StoryBank.jsx';
import { COACH_SPRING } from './coachingUi.js';

/** Resource navigation owns its state. Story Bank mounts only when selected,
 * preserving the existing API and dedicated recording handoff.
 */
function CoachingResources({ connected, onPractice, reduced }) {
  const [secondary, setSecondary] = useState('Story Bank');
  return (
<section className="coaching-resource-section" aria-label="Coaching resources">
          <div className="coaching-resource-tabs" role="group" aria-label="Coaching resources">
            {['Story Bank', 'Mastery Roadmap'].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={secondary === name}
                className={secondary === name ? 'is-active' : ''}
                onClick={() => setSecondary(name)}
              >
                {secondary === name && (
                  <motion.span
                    layoutId="coaching-resources-pill"
                    transition={reduced ? { duration: 0 } : COACH_SPRING}
                  />
                )}
                <span>{name}</span>
              </button>
            ))}
          </div>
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
                      These stages describe available areas of practice—not automatic certifications
                      or inferred mastery.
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
