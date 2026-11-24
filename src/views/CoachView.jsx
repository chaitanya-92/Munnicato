import '../styles/question-coaching-premium.css';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { COACH_EXERCISES, getCoachFocus } from '../config/coaching.js';
import CoachingJourney from '../features/coaching/CoachingJourney.jsx';
import TrainingHero from '../features/coaching/TrainingHero.jsx';
import ExerciseCatalog from '../features/coaching/ExerciseCatalog.jsx';
import CoachingResources from '../features/coaching/CoachingResources.jsx';
import ExerciseDetail from '../features/coaching/ExerciseDetail.jsx';

const EMPTY_RECORDS = [];

/** Page coordinator: no search/filter state, no inline exercise map, no
 * duplicate recorder. Independent subtrees render only for their inputs.
 */
export default function CoachView({
  records = EMPTY_RECORDS,
  connected,
  onPractice,
  onPracticeMedia,
  onReview,
}) {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(null);
  const returnRef = useRef(null);
  const analyzedRecords = useMemo(
    () => records.filter((record) => Boolean(record.analysis)),
    [records],
  );
  const focus = useMemo(() => getCoachFocus(analyzedRecords), [analyzedRecords]);
  const recommended =
    focus.exercise || COACH_EXERCISES.find((exercise) => exercise.id === 'baseline');
  const measuredWords = Number.isFinite(analyzedRecords[0]?.metrics?.wordCount)
    ? analyzedRecords[0].metrics.wordCount
    : null;

  const openExercise = useCallback((exercise) => {
    const active = document.activeElement;
    returnRef.current = active instanceof HTMLElement ? active : null;
    setSelected(exercise);
  }, []);
  const closeExercise = useCallback(() => {
    setSelected(null);
    requestAnimationFrame(() => returnRef.current?.focus());
  }, []);
  const record = useCallback(
    (exercise, mediaType) => {
      if (onPracticeMedia) onPracticeMedia(exercise, mediaType);
      else onPractice(exercise);
      setSelected(null);
    },
    [onPractice, onPracticeMedia],
  );

  return (
    <LayoutGroup id="munnicato-coaching-studio">
      <section className="coaching-studio" aria-label="Personal Coach">
        <header className="coaching-page-heading">
          <div>
            <span className="coaching-kicker">TRAINING / INTENTIONAL COMMUNICATION</span>
            <h1>
              Coaching <em>Studio.</em>
            </h1>
            <p>Find a skill. Practise with purpose. Improve with evidence.</p>
          </div>
          <div className="coaching-heading-count">
            <span>TRAINING LIBRARY</span>
            <strong>{COACH_EXERCISES.length}</strong>
            <small>focused exercises</small>
          </div>
        </header>
        <div className="coaching-feature-grid">
          <TrainingHero
            baseline={analyzedRecords.length > 0}
            focus={focus}
            analyzedCount={analyzedRecords.length}
            measuredWords={measuredWords}
            recommended={recommended}
            onOpen={openExercise}
            onReview={onReview}
            reduced={reduced}
          />
          <CoachingJourney />
        </div>
        <ExerciseCatalog reduced={reduced} onOpen={openExercise} />
        <CoachingResources connected={connected} onPractice={onPractice} reduced={reduced} />
        <AnimatePresence>
          {selected && (
            <ExerciseDetail
              key={selected.id}
              exercise={selected}
              reduced={reduced}
              onClose={closeExercise}
              onRecord={record}
            />
          )}
        </AnimatePresence>
      </section>
    </LayoutGroup>
  );
}
