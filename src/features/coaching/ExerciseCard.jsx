import React, { memo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Target } from 'lucide-react';
import { COACH_SKILL_ICONS, COACH_SPRING } from './coachingUi.js';

/** A single reusable drill card. Motion only tracks the shared element for
 * focus expansion; avoid measuring the entire grid on every filter change.
 */
function ExerciseCard({ exercise, reduced, onOpen }) {
  const Icon = COACH_SKILL_ICONS[exercise.skill] || Target;
  return (
<motion.article
                    key={exercise.id}
                    layoutId={'coaching-exercise-' + exercise.id}
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={reduced ? { duration: 0 } : COACH_SPRING}
                    className="card exercise-card coaching-exercise-card"
                  >
                    <div className="coaching-exercise-card-top">
                      <span className="coaching-exercise-icon">
                        <Icon size={20} />
                      </span>
                      <span className="coaching-exercise-category">{exercise.skill}</span>
                    </div>
                    <h3>{exercise.label}</h3>
                    <p>{exercise.prompt}</p>
                    <button
                      type="button"
                      aria-label={'Explore ' + exercise.label}
                      className="coaching-exercise-open"
                      onClick={() => onOpen(exercise)}
                    >
                      Explore exercise <ArrowRight size={16} />
                    </button>
                  </motion.article>
  );
}
export default memo(ExerciseCard);
