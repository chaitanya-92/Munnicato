import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  FilePlus2,
  Filter,
  GraduationCap,
  History,
  Info,
  ListChecks,
  Mic2,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { dailyLearning } from '../config/dailyLearning.js';
import {
  getDailyAcademyQuestion,
  getDailyQuestionQueue,
  getQuestionCollections,
  QUESTION_CATEGORIES,
  QUESTION_DIFFICULTIES,
  QUESTION_COLLECTIONS,
  QUESTION_TYPES,
} from '../config/questionAcademy.js';
import useDailyLearning from '../hooks/useDailyLearning.js';
import useQuestionAcademy from '../hooks/useQuestionAcademy.js';
import { request } from '../lib/api.js';
import QuestionFocusWorkspace from '../components/QuestionFocusWorkspace.jsx';

const TABS = ['Today', 'Question Library', 'Grammar Book', 'Revision'];
const CATEGORIES = [
  'All Questions',
  'Daily Communication Challenges',
  'Questions to Practice',
  'Previously Completed',
  'Grammar Questions',
  'AI-Generated Questions',
  'Saved Questions',
];
const PER_PAGE = 9;
const SPRING = { type: 'spring', stiffness: 420, damping: 36 };
const BLANK = {
  title: '',
  text: '',
  topic: '',
  category: 'Communication',
  difficulty: 'Foundation',
  type: 'communication',
  options: '',
  source: 'Manual entry',
};
function safeDraftKey(userId, questionId) {
  return 'munnicato-academy-draft:' + userId + ':' + questionId;
}
function cachedDraft(userId, questionId) {
  try {
    return localStorage.getItem(safeDraftKey(userId, questionId)) || '';
  } catch {
    return '';
  }
}
function parseCSV(content) {
  const rows = [];
  let cell = '',
    row = [],
    quoted = false;
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"' && quoted && content[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && content[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2) throw new Error('The CSV needs a header and at least one question.');
  const headers = rows.shift().map((h) => h.trim().toLowerCase());
  if (!headers.includes('text')) throw new Error('CSV requires a "text" column.');
  return rows.map((values) => {
    const entry = Object.fromEntries(headers.map((key, i) => [key, values[i] || '']));
    return {
      ...entry,
      options: entry.options ? entry.options.split('|').map((x) => x.trim()) : [],
    };
  });
}
function parseQuestionsFile(text, filename) {
  if (filename.toLowerCase().endsWith('.csv')) return parseCSV(text);
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data?.questions;
  if (!Array.isArray(list) || !list.length)
    throw new Error('Use a JSON array or an object containing a nonempty "questions" array.');
  return list;
}
function readQueueKey(userId, date) {
  return 'munnicato-academy-today:' + userId + ':' + date;
}
function QuestionResult({ question, progress, onOpen, onSaved, selected, reduced }) {
  const bookmarked = Boolean(progress?.bookmarked);
  return (
    <motion.article
      key={question.id}
      layout={reduced ? false : 'position'}
      layoutId={'academy-focus-library-' + question.id}
      className={'academy-result' + (selected ? ' is-selected' : '')}
      initial={reduced ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
      transition={{ duration: reduced ? 0 : 0.18 }}
    >
      <button
        type="button"
        className="academy-result-open"
        id={'academy-question-' + question.id}
        aria-label={'Practice ' + question.title}
        onClick={() => onOpen(question, 'library')}
      >
        <span className="academy-result-topic">
          {question.category} / {question.topic} <i /> {question.difficulty}
        </span>
        <strong>{question.title}</strong>
        <small>{question.text}</small>
        <span className="academy-result-footer">
          <span>{question.source}</span>
          {progress?.completed && (
            <span className="academy-result-completed">
              <CheckCircle2 size={13} /> Practiced
            </span>
          )}
        </span>
      </button>
      <div className="academy-result-side">
        <button
          type="button"
          className={'academy-save' + (bookmarked ? ' is-saved' : '')}
          aria-label={(bookmarked ? 'Remove bookmark ' : 'Bookmark ') + question.title}
          aria-pressed={bookmarked}
          onClick={() => onSaved(question.id)}
        >
          <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="academy-open-arrow"
          aria-label={'Open ' + question.title}
          onClick={() => onOpen(question, 'library')}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </motion.article>
  );
}

export default function QuestionsView({
  connected,
  userId = 'guest',
  onPractice,
  onPracticeMedia,
}) {
  const reduced = useReducedMotion();
  const dailyLearningState = useDailyLearning(connected);
  const {
    date,
    state: legacyDaily,
    loading: dailyLoading,
    saving: dailySaving,
    save: saveDaily,
  } = dailyLearningState;
  const {
    questions,
    progress,
    loading,
    busy,
    error,
    setError,
    lastImport,
    updatePreference,
    submit,
    attemptsFor,
    importQuestions,
  } = useQuestionAcademy(connected);
  const [tab, setTab] = useState('Today');
  const [collection, setCollection] = useState('All Questions');
  const [difficulty, setDifficulty] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [focus, setFocus] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [queueIds, setQueueIds] = useState([]);
  const [queueDate, setQueueDate] = useState('');
  const [adding, setAdding] = useState(false);
  const [manual, setManual] = useState(BLANK);
  const [uploadIssue, setUploadIssue] = useState('');
  const inputRef = useRef(null);
  const returnRef = useRef(null);
  const todayQuestion = useMemo(() => getDailyAcademyQuestion(date), [date]);
  const loaded = !loading && !dailyLoading;

  // The daily deck is pinned once for each user/date. Progress updates or
  // completed submissions must not reorder today's selection.
  useEffect(() => {
    if (!loaded) return;
    const key = readQueueKey(userId, date);
    if (queueDate === key) return;
    let stored = [];
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(data)) stored = data;
    } catch {
      /* Browser storage is optional. */
    }
    const ids = new Set(questions.map((question) => question.id));
    const remote = Array.isArray(legacyDaily.academyQuestionIds)
      ? legacyDaily.academyQuestionIds.filter((id) => ids.has(id))
      : [];
    const valid = stored.filter((id) => ids.has(id));
    const next = remote.length
      ? remote
      : valid.length
        ? valid
        : [
            todayQuestion.id,
            ...getDailyQuestionQueue(questions, progress, date).map((question) => question.id),
          ]
            .filter((id, index, array) => array.indexOf(id) === index)
            .slice(0, 6);
    setQueueIds(next);
    setQueueDate(key);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* unchanged in memory */
    }
    if (connected && !remote.length) {
      request('/api/daily-learning/' + date + '/academy-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds: next }),
      })
        .then((value) => {
          if (!Array.isArray(value.questionIds)) return;
          const pinned = value.questionIds.filter((id) => ids.has(id));
          if (!pinned.length) return;
          setQueueIds(pinned);
          try {
            localStorage.setItem(key, JSON.stringify(pinned));
          } catch {
            /* optional */
          }
        })
        .catch((cause) => setError(cause.message || 'Could not sync today’s question queue.'));
    }
  }, [
    loaded,
    connected,
    userId,
    date,
    queueDate,
    questions,
    progress,
    todayQuestion,
    legacyDaily.academyQuestionIds,
    setError,
  ]);

  const queue = useMemo(
    () => queueIds.map((id) => questions.find((question) => question.id === id)).filter(Boolean),
    [questions, queueIds],
  );
  const completed = (question) =>
    Boolean(
      progress[question.id]?.completed ||
      (question.id === todayQuestion.id && legacyDaily.questionPracticed),
    );
  const dailyDone = queue.filter(completed).length;
  const attempted = questions.filter(
    (question) => Number(progress[question.id]?.attemptCount) > 0,
  ).length;
  const totalCompleted = questions.filter(completed).length;
  const savedCount = questions.filter((question) => progress[question.id]?.bookmarked).length;
  const filterQuery = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      questions.filter((question) => {
        const p = progress[question.id] || {};
        const collections = getQuestionCollections(question, p);
        if (tab === 'Grammar Book' && !collections.includes('Grammar Book')) return false;
        if (tab === 'Revision' && !(p.bookmarked || p.attemptCount)) return false;
        if (collection === 'Daily Communication Challenges' && !collections.includes(collection))
          return false;
        if (collection === 'Questions to Practice' && p.completed) return false;
        if (collection === 'Previously Completed' && !completed(question)) return false;
        if (collection === 'Grammar Questions' && question.category !== 'Grammar') return false;
        if (collection === 'AI-Generated Questions' && question.sourceType !== 'ai') return false;
        if (collection === 'Saved Questions' && !p.bookmarked) return false;
        if (difficulty !== 'All' && question.difficulty !== difficulty) return false;
        return (
          !filterQuery ||
          [question.text, question.title, question.topic, question.category, question.source].some(
            (value) => (value || '').toLowerCase().includes(filterQuery),
          )
        );
      }),
    [
      questions,
      progress,
      tab,
      collection,
      difficulty,
      filterQuery,
      todayQuestion.id,
      legacyDaily.questionPracticed,
    ],
  );
  const paged = filtered.slice(page * PER_PAGE, (page + 1) * PER_PAGE);
  const maxPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  useEffect(() => setPage(0), [tab, collection, difficulty, query]);
  useEffect(() => {
    if (page >= maxPages) setPage(Math.max(0, maxPages - 1));
  }, [page, maxPages]);

  const setDraft = useCallback(
    (id, value) => {
      setDrafts((current) => ({ ...current, [id]: value }));
      try {
        localStorage.setItem(safeDraftKey(userId, id), value);
      } catch {
        /* Keep in memory */
      }
    },
    [userId],
  );
  const readDraft = (id) =>
    Object.hasOwn(drafts, id) ? drafts[id] : progress[id]?.draft || cachedDraft(userId, id);
  const saveDraft = (id) => {
    const value = readDraft(id);
    if (connected && value !== (progress[id]?.draft || '')) updatePreference(id, { draft: value });
  };
  const open = (question, origin) => {
    const element = document.activeElement;
    returnRef.current = element instanceof HTMLElement ? element : null;
    setFocus({ question, origin });
  };
  const close = useCallback(() => {
    setFocus(null);
    requestAnimationFrame(() => returnRef.current?.focus());
  }, []);
  const toggleSaved = (id) => updatePreference(id, { bookmarked: !progress[id]?.bookmarked });
  const sendAttempt = async (question, answer) => {
    const result = await submit(question.id, answer);
    if (result && question.id === todayQuestion.id && !legacyDaily.questionPracticed) {
      await saveDaily({ questionPracticed: true });
    }
    if (result) setDraft(question.id, '');
    return result;
  };
  const record = (exercise, type) => {
    if (onPracticeMedia) onPracticeMedia(exercise, type);
    else onPractice(exercise);
  };

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadIssue('');
    if (file.size > 200000) {
      setUploadIssue('Choose a JSON or CSV file smaller than 200 KB.');
      return;
    }
    try {
      const rows = parseQuestionsFile(await file.text(), file.name);
      if (rows.length > 150) throw new Error('Import at most 150 questions per file.');
      let count = 0,
        duplicates = 0;
      for (let index = 0; index < rows.length; index += 35) {
        const result = await importQuestions(rows.slice(index, index + 35));
        if (!result) return;
        count += result.inserted;
        duplicates += result.duplicates;
      }
      setUploadIssue(count + ' questions imported; ' + duplicates + ' duplicates skipped.');
    } catch (cause) {
      setUploadIssue(cause.message || 'Unable to read this question file.');
    }
  }
  async function addManual(event) {
    event.preventDefault();
    if (!manual.text.trim()) return;
    const result = await importQuestions([
      {
        ...manual,
        options:
          manual.type === 'multiple-choice'
            ? manual.options
                .split('\n')
                .map((option) => option.trim())
                .filter(Boolean)
            : [],
      },
    ]);
    if (result) {
      setManual(BLANK);
      setAdding(false);
    }
  }

  return (
    <LayoutGroup id="munnicato-question-academy">
      <section className="question-academy" aria-label="Question Academy">
        <header className="academy-page-heading">
          <div>
            <span className="academy-kicker">LEARN / PRACTICE / REFINE</span>
            <h1>
              Question <em>Academy.</em>
            </h1>
            <p>Ask with intention. Practice language, listening and clearer conversations.</p>
          </div>
          <div className="academy-heading-progress">
            <span className="academy-stat-label">YOUR LEARNING LIBRARY</span>
            <strong>
              {totalCompleted}
              <span> / {questions.length} completed</span>
            </strong>
            <small>
              {attempted} attempted · {savedCount} saved
            </small>
          </div>
        </header>

        <nav className="academy-tabs" aria-label="Question Academy views">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              className={tab === name ? 'is-active' : ''}
              aria-current={tab === name ? 'page' : undefined}
              onClick={() => {
                setTab(name);
                setCollection('All Questions');
              }}
            >
              {tab === name && (
                <motion.span
                  layoutId="academy-active-tab"
                  className="academy-tab-indicator"
                  transition={reduced ? { duration: 0 } : SPRING}
                />
              )}
              <span>{name}</span>
            </button>
          ))}
        </nav>
        {!connected && (
          <div className="academy-status-note" role="status">
            <Info size={15} />
            You can browse the curated Question Academy. Sign in to save questions, attempts and
            imports across devices.
          </div>
        )}
        {error && (
          <div className="academy-status-note is-error" role="alert">
            <Info size={15} />
            {error}
            <button
              type="button"
              className="academy-text-button"
              onClick={() => setError('')}
              aria-label="Dismiss Academy error"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {tab === 'Today' && (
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
                  onClick={() => open(todayQuestion, 'mission')}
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
                    onClick={() => open(question, 'queue')}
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
        )}

        {tab === 'Grammar Book' && (
          <div className="academy-context-strip">
            <BookOpen size={19} />
            <div>
              <strong>Grammar foundations</strong>
              <p>
                Original tense and subject–verb exercises from the Unified Questionnaire are ready
                to practise. Verified answer keys and any separate Grammar Book lesson materials
                must be supplied before automatic grading.
              </p>
            </div>
          </div>
        )}
        {tab === 'Revision' && (
          <div className="academy-context-strip">
            <History size={19} />
            <div>
              <strong>Return to what matters</strong>
              <p>
                Review previously attempted and saved questions without invented accuracy scores.
              </p>
            </div>
          </div>
        )}
        <section className="academy-repository" aria-label="Question repository">
          <div className="academy-repository-head">
            <div>
              <span className="academy-kicker">DISCOVER / YOUR KNOWLEDGE</span>
              <h2>
                {tab === 'Grammar Book'
                  ? 'Grammar exercises'
                  : tab === 'Revision'
                    ? 'Revision collection'
                    : 'Question repository'}
              </h2>
            </div>
            <div className="academy-repository-tools">
              <span>{filtered.length} questions</span>
              <button
                type="button"
                className="academy-tool-button"
                disabled={!connected}
                onClick={() => setAdding((old) => !old)}
                aria-expanded={adding}
              >
                <Plus size={15} /> Add question
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".json,.csv,application/json,text/csv"
                className="sr-only"
                aria-label="Import question JSON or CSV"
                onChange={handleFile}
              />
              <button
                type="button"
                className="academy-tool-button"
                disabled={!connected || busy}
                onClick={() => inputRef.current?.click()}
              >
                <UploadCloud size={15} /> Import
              </button>
            </div>
          </div>
          {uploadIssue && (
            <p className="academy-import-status" role="status">
              {uploadIssue}
            </p>
          )}
          {adding && (
            <form className="academy-manual-form" onSubmit={addManual}>
              <div className="academy-manual-heading">
                <strong>Add to your collection</strong>
                <button
                  type="button"
                  className="academy-icon-action"
                  onClick={() => setAdding(false)}
                  aria-label="Close question form"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="academy-manual-fields">
                <label>
                  Question title
                  <input
                    className="input input-bordered"
                    required
                    maxLength={110}
                    value={manual.title}
                    onChange={(e) => setManual((p) => ({ ...p, title: e.target.value }))}
                  />
                </label>
                <label>
                  Topic
                  <input
                    className="input input-bordered"
                    maxLength={95}
                    value={manual.topic}
                    onChange={(e) => setManual((p) => ({ ...p, topic: e.target.value }))}
                  />
                </label>
                <label>
                  Type
                  <select
                    className="select select-bordered"
                    value={manual.type}
                    onChange={(e) => setManual((p) => ({ ...p, type: e.target.value }))}
                  >
                    {QUESTION_TYPES.map((v) => (
                      <option key={v} value={v}>
                        {v.replace('-', ' ')}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Difficulty
                  <select
                    className="select select-bordered"
                    value={manual.difficulty}
                    onChange={(e) => setManual((p) => ({ ...p, difficulty: e.target.value }))}
                  >
                    {QUESTION_DIFFICULTIES.filter((v) => v !== 'All').map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Question text
                <textarea
                  className="textarea textarea-bordered"
                  required
                  maxLength={650}
                  rows={2}
                  value={manual.text}
                  onChange={(e) => setManual((p) => ({ ...p, text: e.target.value }))}
                />
              </label>
              {manual.type === 'multiple-choice' && (
                <label>
                  Options (one per line)
                  <textarea
                    className="textarea textarea-bordered"
                    value={manual.options}
                    onChange={(e) => setManual((p) => ({ ...p, options: e.target.value }))}
                    rows={3}
                  />
                </label>
              )}
              <div className="academy-form-actions">
                <small>No answer keys are fabricated or automatically graded.</small>
                <button className="btn btn-primary btn-sm" disabled={busy || !manual.text.trim()}>
                  Save question
                </button>
              </div>
            </form>
          )}
          <div className="academy-filters">
            <label className="academy-search">
              <Search size={17} />
              <input
                type="search"
                aria-label="Search question repository"
                placeholder="Search by question, grammar, topic or source…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={15} />
                </button>
              )}
            </label>
            <div className="academy-difficulties" role="group" aria-label="Difficulty">
              {QUESTION_DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  className={difficulty === level ? 'is-active' : ''}
                  aria-pressed={difficulty === level}
                  onClick={() => setDifficulty(level)}
                >
                  {difficulty === level && (
                    <motion.span
                      layoutId="academy-difficulty"
                      transition={reduced ? { duration: 0 } : SPRING}
                    />
                  )}
                  <strong>{level}</strong>
                </button>
              ))}
            </div>
          </div>
          <div className="academy-repository-grid">
            <aside className="academy-collections" aria-label="Question collections">
              <span className="academy-rail-label">COLLECTIONS</span>
              {CATEGORIES.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={collection === name ? 'is-current' : ''}
                  onClick={() => setCollection(name)}
                  aria-current={collection === name ? 'true' : undefined}
                >
                  {collection === name && (
                    <motion.span
                      className="academy-collection-active"
                      layoutId="academy-collection-pill"
                      transition={reduced ? { duration: 0 } : SPRING}
                    />
                  )}
                  <span>{name}</span>
                </button>
              ))}
            </aside>
            <div className="academy-results">
              {loading ? (
                <div className="academy-loading">
                  <span className="loading loading-spinner loading-md" /> Loading your questions…
                </div>
              ) : paged.length ? (
                <div className="academy-results-list academy-scroll">
                  <AnimatePresence initial={false}>
                    {paged.map((question) => (
                      <QuestionResult
                        key={question.id}
                        question={question}
                        progress={progress[question.id]}
                        reduced={reduced}
                        selected={focus?.question.id === question.id}
                        onOpen={open}
                        onSaved={toggleSaved}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="academy-empty">
                  <CircleHelp size={24} />
                  <h3>No questions match this view.</h3>
                  <p>
                    Try another collection or difficulty. AI-generated questions are shown only
                    after real content has been imported.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCollection('All Questions');
                      setDifficulty('All');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
              <footer className="academy-pagination">
                <span>
                  Showing {paged.length ? page * PER_PAGE + 1 : 0}–
                  {Math.min(filtered.length, (page + 1) * PER_PAGE)} of {filtered.length}
                </span>
                <div>
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((x) => x - 1)}
                    aria-label="Previous question page"
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <span>
                    {page + 1} / {maxPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= maxPages - 1}
                    onClick={() => setPage((x) => x + 1)}
                    aria-label="Next question page"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </footer>
            </div>
          </div>
        </section>
        <AnimatePresence>
          {focus && (
            <QuestionFocusWorkspace
              key={focus.question.id}
              question={focus.question}
              layoutId={'academy-focus-' + focus.origin + '-' + focus.question.id}
              connected={connected}
              draft={readDraft(focus.question.id)}
              onDraftChange={setDraft}
              onDraftBlur={saveDraft}
              onSubmit={sendAttempt}
              loadAttempts={attemptsFor}
              onClose={close}
              onPracticeMedia={record}
              progress={progress[focus.question.id]}
              saving={busy || dailySaving}
            />
          )}
        </AnimatePresence>
      </section>
    </LayoutGroup>
  );
}
