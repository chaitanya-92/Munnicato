import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clapperboard,
  ClipboardList,
  Eye,
  GraduationCap,
  Headphones,
  ListFilter,
  MessageCircle,
  Mic2,
  Play,
  ScanFace,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Video,
  X,
} from 'lucide-react';
import { COACH_EXERCISES, MASTERY_STAGES, getCoachFocus } from '../config/coaching.js';
import StoryBank from '../components/StoryBank.jsx';

const SPRING = { type: 'spring', stiffness: 430, damping: 37, mass: 0.85 };
const ICONS = {
  Voice: AudioLines,
  Verbal: MessageCircle,
  Storytelling: BookOpen,
  'Body language': ScanFace,
  Listening: Headphones,
  Professional: ClipboardList,
  Assessment: Target,
};
const CATEGORIES = [
  'All',
  'Voice',
  'Verbal',
  'Storytelling',
  'Body language',
  'Listening',
  'Professional',
  'Assessment',
];

function ExerciseDetail({ exercise, onClose, onRecord, reduced }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const Icon = ICONS[exercise.skill] || Target;
  useEffect(() => {
    const prior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab') return;
      const nodes = [...(panelRef.current?.querySelectorAll('button:not([disabled])') || [])];
      if (!nodes.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prior;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return createPortal(
    <motion.div
      className="coaching-focus-overlay"
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.22 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={'Coach ' + exercise.label}
        layoutId={'coaching-exercise-' + exercise.id}
        transition={reduced ? { duration: 0 } : SPRING}
        className="coaching-focus-workspace"
      >
        <div className="coaching-focus-head">
          <span className="coaching-kicker">COACHING STUDIO / FOCUSED PRACTICE</span>
          <button
            ref={closeRef}
            type="button"
            className="coaching-icon-action"
            aria-label="Return to exercise catalog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div className="coaching-focus-content">
          <span className="coaching-exercise-tag">
            <Icon size={18} />
            {exercise.skill}
          </span>
          <h2>
            {exercise.label}
            <em>.</em>
          </h2>
          <p className="coaching-focus-lead">
            Build one deliberate speaking skill with a focused five-minute session.
          </p>
          <div className="coaching-focus-brief">
            <div>
              <span>01 / YOUR OBJECTIVE</span>
              <h3>{exercise.skill}</h3>
              <p>
                Practise the skill described in the exercise instructions. Focus on one improvement
                at a time.
              </p>
            </div>
            <div>
              <span>02 / YOUR INSTRUCTIONS</span>
              <h3>What to do</h3>
              <p>{exercise.prompt}</p>
            </div>
          </div>
          <div className="coaching-focus-flow">
            <div>
              <Mic2 size={18} />
              <strong>Record</strong>
              <small>Five-minute take</small>
            </div>
            <ChevronRight size={16} />
            <div>
              <Eye size={18} />
              <strong>Review</strong>
              <small>Replay locally</small>
            </div>
            <ChevronRight size={16} />
            <div>
              <Target size={18} />
              <strong>Improve</strong>
              <small>Repeat with intent</small>
            </div>
          </div>
          <div className="coaching-focus-footer">
            <div>
              <span className="coaching-kicker">CHOOSE YOUR SESSION</span>
              <p>Both actions use your existing private recorder.</p>
            </div>
            <div className="coaching-record-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onRecord(exercise, 'video')}
              >
                <Video size={16} /> Record video
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onRecord(exercise, 'audio')}
              >
                <Headphones size={16} /> Record audio
              </button>
            </div>
          </div>
          <button type="button" className="coaching-back-link" onClick={onClose}>
            <ArrowLeft size={16} /> Back to training catalog
          </button>
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  );
}
function CoachingJourney() {
  const steps = [
    { label: 'Record', detail: 'Capture an honest take', icon: Mic2 },
    { label: 'Review', detail: 'Watch or listen back', icon: Eye },
    { label: 'Improve', detail: 'Repeat one focused drill', icon: Target },
  ];
  return (
    <aside className="coaching-journey" aria-label="Coaching journey">
      <span className="coaching-kicker">YOUR PRACTICE LOOP</span>
      <h2>Deliberate progress.</h2>
      <ol>
        {steps.map(({ label, detail, icon: Icon }, index) => (
          <li key={label}>
            <div className="coaching-journey-mark">
              <Icon size={17} />
            </div>
            <div>
              <strong>{label}</strong>
              <small>{detail}</small>
            </div>
            <span className="coaching-journey-index">{String(index + 1).padStart(2, '0')}</span>
          </li>
        ))}
      </ol>
      <p>Practice is measured from saved work—not a decorative completion animation.</p>
    </aside>
  );
}

export default function CoachView({
  records = [],
  connected,
  onPractice,
  onPracticeMedia,
  onReview,
}) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [secondary, setSecondary] = useState('Story Bank');
  const returnRef = useRef(null);
  const analyzedRecords = useMemo(
    () => records.filter((record) => Boolean(record.analysis)),
    [records],
  );
  const focus = useMemo(() => getCoachFocus(analyzedRecords), [analyzedRecords]);
  const baseline = analyzedRecords.length > 0;
  const availableExercises = useMemo(
    () =>
      COACH_EXERCISES.filter(
        (exercise) =>
          (category === 'All' || category === exercise.skill) &&
          (!search.trim() ||
            [exercise.label, exercise.skill, exercise.prompt].some((text) =>
              text.toLowerCase().includes(search.trim().toLowerCase()),
            )),
      ),
    [category, search],
  );
  const record = (exercise, mediaType) => {
    if (onPracticeMedia) onPracticeMedia(exercise, mediaType);
    else onPractice(exercise);
    setSelected(null);
  };
  const openExercise = (exercise) => {
    const active = document.activeElement;
    returnRef.current = active instanceof HTMLElement ? active : null;
    setSelected(exercise);
  };
  const closeExercise = useCallback(() => {
    setSelected(null);
    requestAnimationFrame(() => returnRef.current?.focus());
  }, []);
  const recommended =
    focus.exercise || COACH_EXERCISES.find((exercise) => exercise.id === 'baseline');
  const lastAnalyzed = analyzedRecords[0];
  const measuredWords = Number.isFinite(lastAnalyzed?.metrics?.wordCount)
    ? lastAnalyzed.metrics.wordCount
    : null;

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
          <motion.article
            className="coaching-training-hero"
            layout
            transition={reduced ? { duration: 0 } : SPRING}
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
                      {analyzedRecords.length} analyzed{' '}
                      {analyzedRecords.length === 1 ? 'take' : 'takes'}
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
                      onClick={() => openExercise(recommended)}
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
                      onClick={() => openExercise(recommended)}
                    >
                      Begin baseline <ArrowRight size={17} />
                    </button>
                    <small>Record video or audio, then review your first take.</small>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
          <CoachingJourney />
        </div>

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
            <div
              className="coaching-category-scroll coaching-scroll"
              role="group"
              aria-label="Filter coaching exercises by skill"
            >
              {CATEGORIES.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  className={category === skill ? 'is-active' : ''}
                  aria-pressed={category === skill}
                  onClick={() => setCategory(skill)}
                >
                  {category === skill && (
                    <motion.span
                      layoutId="coaching-active-category"
                      className="coaching-category-highlight"
                      transition={reduced ? { duration: 0 } : SPRING}
                    />
                  )}
                  <span>{skill === 'Body language' ? 'Body Language' : skill}</span>
                </button>
              ))}
            </div>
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
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear exercise search"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>
          <div className="coaching-exercise-grid">
            <AnimatePresence initial={false} mode="popLayout">
              {availableExercises.map((exercise) => {
                const Icon = ICONS[exercise.skill] || Target;
                return (
                  <motion.article
                    key={exercise.id}
                    layout={!reduced}
                    layoutId={'coaching-exercise-' + exercise.id}
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={reduced ? { duration: 0 } : SPRING}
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
                      onClick={() => openExercise(exercise)}
                    >
                      Explore exercise <ArrowRight size={16} />
                    </button>
                  </motion.article>
                );
              })}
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
                    transition={reduced ? { duration: 0 } : SPRING}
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
