import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, ArrowRight, Target, GraduationCap } from 'lucide-react';
import { COACH_EXERCISES, MASTERY_STAGES, getCoachFocus } from '../config/coaching.js';
import StoryBank from '../components/StoryBank.jsx';
import { AnimatedSegmentedControl, PREMIUM_SPRING } from '../components/motion/PremiumMotion.jsx';

export default function CoachView({ records, connected, onPractice, onReview }) {
  const [skillFilter, setSkillFilter] = useState('All');
  const reduce = useReducedMotion();
  const focus = useMemo(() => getCoachFocus(records), [records]);
  const analyzedSessions = records.filter((record) => Boolean(record.analysis)).length;
  // This progress is only for collecting one baseline analysis. It does not
  // imply mastery, confidence, or a clinical assessment.
  const baselinePercent = analyzedSessions ? 100 : 0;
  const skills = ['All', ...new Set(COACH_EXERCISES.map((exercise) => exercise.skill))];
  const exercises = COACH_EXERCISES.filter(
    (exercise) => skillFilter === 'All' || exercise.skill === skillFilter,
  );

  return (
    <section className="max-w-5xl mx-auto pt-4 space-y-4 pb-7" aria-label="Communication coach">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">Personal Coach</h1>
          <p className="text-xs mt-1 text-base-content/55">
            One measurable focus at a time. Practice with your existing recorders.
          </p>
        </div>
        <span className="badge badge-primary badge-outline">Personalized practice</span>
      </header>

      <article className="card bg-base-100 border border-base-300 p-4 gap-3 ui-reveal">
        <div className="text-xs text-primary font-semibold flex items-center gap-2">
          <Target size={16} /> CURRENT IMPROVEMENT FOCUS
        </div>
        <div className="flex items-center gap-4">
          <div
            className={
              analyzedSessions
                ? 'radial-progress text-primary shrink-0'
                : 'coach-baseline-empty shrink-0'
            }
            style={
              analyzedSessions
                ? { '--value': baselinePercent, '--size': '3.3rem', '--thickness': '4px' }
                : undefined
            }
            role="progressbar"
            aria-valuenow={baselinePercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Initial analyzed speaking baseline progress"
          >
            <span className="text-xs font-semibold">{baselinePercent}%</span>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">{focus.skill}</h2>
            <p className="text-sm text-base-content/70 mt-1">{focus.evidence}</p>
          </div>
        </div>
        <div className="space-y-1.5">
          <progress
            className="progress progress-primary w-full"
            value={baselinePercent}
            max="100"
            aria-label="Initial recording baseline progress"
          />
          <p className="text-xs text-base-content/55">
            {analyzedSessions
              ? 'Initial analyzed baseline collected'
              : 'Complete one analyzed speaking session to establish your baseline'}
          </p>
        </div>
        {focus.source?.id && (
          <button
            type="button"
            className="link link-primary w-fit text-sm"
            onClick={() => onReview(focus.source)}
          >
            View supporting recording
          </button>
        )}
        <div className="flex items-center flex-wrap gap-3 border-t border-base-300 pt-3">
          <span className="text-sm">Next: {focus.exercise.label}</span>
          <button
            type="button"
            className="btn btn-primary btn-sm ml-auto"
            onClick={() => onPractice(focus.exercise)}
          >
            Practice this <ArrowRight size={15} />
          </button>
        </div>
      </article>

      <section className="card bg-base-100 border border-base-300 p-4 space-y-3 ui-reveal">
        <div>
          <h2 className="font-semibold text-sm flex gap-2 items-center">
            <BookOpen size={17} /> Exercise library
          </h2>
          <p className="text-xs text-base-content/55 mt-1">
            Choose an exercise, then record video or voice.
          </p>
        </div>
        <AnimatedSegmentedControl
          ariaLabel="Filter exercises by skill"
          className="motion-filter-group coach-motion-filters"
          itemClassName="motion-segmented-option"
          items={skills.map((skill) => ({ value: skill, label: skill }))}
          value={skillFilter}
          onChange={setSkillFilter}
        />
        <div className="grid md:grid-cols-2 gap-2">
          <AnimatePresence initial={false} mode="popLayout">
          {exercises.map((exercise) => (
            <motion.article
              key={exercise.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
              transition={reduce ? { duration: 0 } : { layout: PREMIUM_SPRING, opacity: { duration: 0.18 }, scale: { duration: 0.18 } }}
              className="card exercise-card p-3 flex flex-row items-start gap-3"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{exercise.label}</p>
                <p className="text-[11px] text-primary my-1">{exercise.skill}</p>
                <p className="text-xs text-base-content/65 leading-5">{exercise.prompt}</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-square shrink-0 tooltip tooltip-left"
                data-tip={'Practice ' + exercise.label}
                aria-label={'Practice ' + exercise.label}
                onClick={() => onPractice(exercise)}
              >
                <ArrowRight size={17} />
              </button>
            </motion.article>
          ))}
          </AnimatePresence>
        </div>
      </section>

      <StoryBank connected={connected} onPractice={onPractice} />

      <section className="card bg-base-100 border border-base-300 p-4 md:p-5">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <GraduationCap size={17} /> Mastery roadmap
        </h2>
        <p className="text-xs text-base-content/55 mt-1 mb-3">
          Flexible practice stages, not automatic certifications or inferred mastery.
        </p>
        <ol className="grid sm:grid-cols-2 gap-2 ui-cascade">
          {MASTERY_STAGES.map((stage, index) => (
            <li
              key={stage}
              className="flex items-center gap-2 rounded-lg border border-base-300 px-3 py-2.5"
            >
              <span className="badge badge-ghost badge-sm tabular-nums">{index + 1}</span>
              <span className="text-sm">{stage}</span>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
