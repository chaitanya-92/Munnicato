import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, CircleHelp, Plus, Search, UploadCloud, X } from 'lucide-react';
import { getQuestionCollections, QUESTION_DIFFICULTIES, QUESTION_TYPES } from '../../config/questionAcademy.js';
import QuestionResultCard from './QuestionResultCard.jsx';
import { BLANK, parseQuestionsFile } from './questionUtils.js';

const PER_PAGE = 9;
const SPRING = { type: 'spring', stiffness: 420, damping: 36 };
const CATEGORIES = [
  'All Questions', 'Daily Communication Challenges', 'Questions to Practice',
  'Previously Completed', 'Grammar Questions', 'AI-Generated Questions', 'Saved Questions',
];

/** Search, filtering, imports and pagination intentionally live BELOW this
 * boundary, so keystrokes cannot re-render the daily mission or focus editor.
 */
function QuestionRepository({
  questions, progress, connected, tab, loading, busy,
  importQuestions, todayQuestionId, legacyPracticed,
  focusId, onOpen, onSaved, reduced,
}) {
  const [collection, setCollection] = useState('All Questions');
  const [difficulty, setDifficulty] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const [manual, setManual] = useState(BLANK);
  const [uploadIssue, setUploadIssue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => setCollection('All Questions'), [tab]);
  useEffect(() => setPage(0), [tab, collection, difficulty, query]);
  const filtered = useMemo(() => {
    const filterQuery = query.trim().toLowerCase();
    return questions.filter((question) => {
      const p = progress[question.id] || {};
      const collections = getQuestionCollections(question, p);
      if (tab === 'Grammar Book' && !collections.includes('Grammar Book')) return false;
      if (tab === 'Revision' && !(p.bookmarked || p.attemptCount)) return false;
      if (collection === 'Daily Communication Challenges' && !collections.includes(collection)) return false;
      if (collection === 'Questions to Practice' && p.completed) return false;
      if (collection === 'Previously Completed' &&
        !(p.completed || (question.id === todayQuestionId && legacyPracticed))) return false;
      if (collection === 'Grammar Questions' && question.category !== 'Grammar') return false;
      if (collection === 'AI-Generated Questions' && question.sourceType !== 'ai') return false;
      if (collection === 'Saved Questions' && !p.bookmarked) return false;
      if (difficulty !== 'All' && question.difficulty !== difficulty) return false;
      return !filterQuery || [question.text, question.title, question.topic, question.category, question.source]
        .some((value) => (value || '').toLowerCase().includes(filterQuery));
    });
  }, [questions, progress, tab, collection, difficulty, query, todayQuestionId, legacyPracticed]);
  const maxPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, maxPages - 1);
  const paged = filtered.slice(currentPage * PER_PAGE, (currentPage + 1) * PER_PAGE);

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
                      <QuestionResultCard
                        key={question.id}
                        question={question}
                        progress={progress[question.id]}
                        reduced={reduced}
                        selected={focusId === question.id}
                        onOpen={onOpen}
                        onSaved={onSaved}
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
  );
}
export default memo(QuestionRepository);
