import React, { memo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronRight, Mic2, ShieldCheck } from 'lucide-react';
import { COACH_SPRING } from './coachingUi.js';

/** Only analysis changes should re-render this evidence-driven hero.
 * Do not animate or measure its layout every time filters change.
 */
function TrainingHero({ baseline, focus, analyzedCount, measuredWords,
  recommended, onOpen, onReview, reduced }) {
  return (
<motion.article
            className="coaching-training-hero"
            transition={reduced ? { duration: 0 } : COACH_SPRING}
          >
            <AnimatePresence mode="wait" initial={false}>
              {baseline ? (
                <motion.div
                  key="personalized"
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.22 }}
                >
                  <span className="coaching-kicker">PERSONALIZED TRAINING FOCUS</span>
                  <div className="coaching-hero-title">
                    <h2>
                      {focus.skill}
                      <em>.</em>
                    </h2>
                    <span className="coaching-analyzed-count">
                      {analyzedCount} analyzed{' '}
                      {analyzedCount === 1 ? 'take' : 'takes'}
                    </span>
                  </div>
                  <p className="coaching-hero-description">{focus.evidence}</p>
                  <div className="coaching-hero-stats">
                    {measuredWords !== null && (
                      <span>
                        Latest session <strong>{measuredWords} words measured</strong>
                      </span>
                    )}
                    <span>
                      Recommended next <strong>{recommended.label}</strong>
                    </span>
                  </div>
                  <div className="coaching-hero-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpen(recommended)}
                    >
                      View recommended drill <ArrowRight size={16} />
                    </button>
                    {focus.source?.id && (
                      <button
                        type="button"
                        className="coaching-plain-action"
                        onClick={() => onReview(focus.source)}
                      >
                        Review evidence <ChevronRight size={16} />
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="baseline"
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.22 }}
                >
                  <span className="coaching-kicker">STEP ONE / YOUR BASELINE</span>
                  <h2>
                    Establish your <em>baseline.</em>
                  </h2>
                  <p className="coaching-hero-description">
                    Begin with a natural five-minute speaking session. Once a real analysis is
                    available, the Studio can identify specific areas to practise. No scores are
                    shown before evidence exists.
                  </p>
                  <div className="coaching-hero-meta">
                    <span>
                      <Mic2 size={15} /> 05:00 speaking session
                    </span>
                    <span>
                      <ShieldCheck size={15} /> Private until you save
                    </span>
                  </div>
                  <div className="coaching-hero-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpen(recommended)}
                    >
                      Begin baseline <ArrowRight size={17} />
                    </button>
                    <small>Record video or audio, then review your first take.</small>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
  );
}
export default memo(TrainingHero);
