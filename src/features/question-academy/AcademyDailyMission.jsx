import React, { memo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Clock3, CheckCircle2 } from 'lucide-react';

const SPRING = { type: 'spring', stiffness: 420, damping: 36 };

/** Stable daily mission and independently scrollable practice queue. */
function AcademyDailyMission({ date, todayQuestion, queue, progress, legacyPracticed, reduced, onOpen }) {
  const completed = (question) => Boolean(progress[question.id]?.completed ||
    (question.id === todayQuestion.id && legacyPracticed));
  const dailyDone = queue.filter(completed).length;
  return (
<div className="academy-daily">
            <motion.article
              className="academy-mission"
              layoutId={'academy-focus-mission-' + todayQuestion.id}
              transition={reduced ? { duration: 0 } : SPRING}
            >
              <div className="academy-mission-head">
                <span className="academy-kicker">TODAY'S LEARNING MISSION / {date}</span>
                <span className="academy-mission-duration">
                  <Clock3 size={14} /> 5 MIN PRACTICE
                </span>
              </div>
              <h2>{todayQuestion.title}</h2>
              <p className="academy-mission-description">{todayQuestion.text}</p>
              <div className="academy-mission-contrast">
                <div>
                  <small>INSTEAD OF</small>
                  <strong>“{todayQuestion.weak}”</strong>
                </div>
                <div>
                  <small>TRY THIS STRUCTURE</small>
                  <strong>{todayQuestion.pattern}</strong>
                </div>
              </div>
              <div className="academy-mission-actions">
                <button
                  id="academy-mission-launch"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onOpen(todayQuestion, 'mission')}
                >
                  Begin today's mission <ArrowRight size={16} />
                </button>
                <span>
                  {completed(todayQuestion) ? (
                    <>
                      <CheckCircle2 size={15} /> Practiced today
                    </>
                  ) : (
                    'One thoughtful answer is enough to begin.'
                  )}
                </span>
              </div>
            </motion.article>
            <aside className="academy-queue" aria-label="Today's Practice Queue">
              <div className="academy-queue-heading">
                <div>
                  <span className="academy-kicker">A FOCUSED ROUTINE</span>
                  <h2>Today's practice queue</h2>
                </div>
                <strong>
                  {dailyDone}/{queue.length || 0}
                </strong>
              </div>
              <div
                className="academy-queue-progress"
                role="progressbar"
                aria-label="Daily question completion"
                aria-valuemin={0}
                aria-valuemax={queue.length || 1}
                aria-valuenow={dailyDone}
              >
                <span
                  style={{ width: (queue.length ? (dailyDone / queue.length) * 100 : 0) + '%' }}
                />
              </div>
              <div className="academy-queue-scroll academy-scroll">
                {queue.map((question, index) => (
                  <motion.button
                    type="button"
                    key={question.id}
                    layoutId={'academy-focus-queue-' + question.id}
                    className="academy-queue-item"
                    onClick={() => onOpen(question, 'queue')}
                  >
                    <span className="academy-queue-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <strong>{question.title}</strong>
                      <small>{question.topic}</small>
                    </span>
                    {completed(question) ? (
                      <CheckCircle2 size={16} className="is-complete" />
                    ) : (
                      <ArrowRight size={15} />
                    )}
                  </motion.button>
                ))}
              </div>
              <div className="academy-queue-footer">
                A stable set of questions for this day, based on real attempts.
              </div>
            </aside>
          </div>
  );
}
export default memo(AcademyDailyMission);
