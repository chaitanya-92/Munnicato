import { AnimatedSegmentedControl } from '../../components/motion/PremiumMotion.jsx';
import React, { memo, useDeferredValue, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { CircleHelp, Search, X } from 'lucide-react';
import { COACH_EXERCISES } from '../../config/coaching.js';
import { COACH_CATEGORIES } from './coachingUi.js';
import ExerciseCard from './ExerciseCard.jsx';

/** Filters and search are local: typing does not re-render the hero,
 * story library or open recording workspace. */
function ExerciseCatalog({ reduced, onOpen }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const deferred = useDeferredValue(search);
  const availableExercises = useMemo(() => {
    const query = deferred.trim().toLowerCase();
    return COACH_EXERCISES.filter(
      (exercise) =>
        (category === 'All' || category === exercise.skill) &&
        (!query ||
          [exercise.label, exercise.skill, exercise.prompt].some((text) =>
            text.toLowerCase().includes(query),
          )),
    );
  }, [category, deferred]);
  return (
    <section className="coaching-library" aria-label="Coaching exercise library">
      <div className="coaching-section-heading">
        <div>
          <span className="coaching-kicker">EXERCISE DISCOVERY / YOUR CATALOG</span>
          <h2>Train a specific skill.</h2>
          <p>Short, deliberate drills. Instructions appear when you open an exercise.</p>
        </div>
        <span className="coaching-exercise-count">{availableExercises.length} EXERCISES</span>
      </div>
      <div className="coaching-library-controls">
        <AnimatedSegmentedControl className="coaching-category-scroll coaching-scroll" ariaLabel="Filter coaching exercises by skill" items={COACH_CATEGORIES.map(value=>({value,label:value==='Body language'?'Body Language':value}))} value={category} onChange={setCategory} activeClassName="is-active" rounded={false} scroll/>
        <label className="coaching-search">
          <Search size={16} />
          <input
            aria-label="Search coaching exercises"
            type="search"
            placeholder="Search exercises…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear exercise search">
              <X size={15} />
            </button>
          )}
        </label>
      </div>
      <div className="coaching-exercise-grid">
        <AnimatePresence initial={false}>
          {availableExercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} reduced={reduced} onOpen={onOpen} />
          ))}
        </AnimatePresence>
        {!availableExercises.length && (
          <div className="coaching-empty">
            <CircleHelp size={22} />
            <strong>No matching exercises.</strong>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
            >
              Clear search and filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export default memo(ExerciseCatalog);
