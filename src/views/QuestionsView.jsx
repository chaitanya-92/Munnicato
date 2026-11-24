import EverydayQuestionLibrary from '../features/question-academy/EverydayQuestionLibrary.jsx';
import { EVERYDAY_QUESTIONS } from '../config/everydayQuestions.js';
import '../styles/question-coaching-premium.css';
import QuestionWall from '../features/question-academy/QuestionWall.jsx';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { BookOpen, History, Info, X } from 'lucide-react';
import { getDailyAcademyQuestion } from '../config/questionAcademy.js';
import useDailyLearning from '../hooks/useDailyLearning.js';
import useQuestionAcademy from '../hooks/useQuestionAcademy.js';
import QuestionFocusWorkspace from '../components/QuestionFocusWorkspace.jsx';
import AcademyDailyMission from '../features/question-academy/AcademyDailyMission.jsx';
import QuestionRepository from '../features/question-academy/QuestionRepository.jsx';
import useDailyQuestionQueue from '../features/question-academy/useDailyQuestionQueue.js';
import { cachedDraft, safeDraftKey } from '../features/question-academy/questionUtils.js';

const TABS = ['Everyday Questions', 'Question Tenses', 'Today', 'Question Library', 'Grammar Book', 'Revision'];
const SPRING = { type: 'spring', stiffness: 420, damping: 36 };

/**
 * Academy orchestration only. Search, pagination, imports and question-card
 * animations are isolated in QuestionRepository; the active draft is owned by
 * QuestionFocusWorkspace. Neither can force this entire page to re-render
 * on each keystroke.
 */
export default function QuestionsView({
  connected,
  userId = 'guest',
  onPractice,
  onPracticeMedia,
}) {
  const reduced = useReducedMotion();
  const {
    date,
    state: daily,
    loading: dailyLoading,
    saving: dailySaving,
    save: saveDaily,
  } = useDailyLearning(connected);
  const {
    questions,
    progress,
    loading,
    busy,
    error,
    setError,
    updatePreference,
    submit,
    attemptsFor,
    importQuestions,
  } = useQuestionAcademy(connected);
  const [tab, setTab] = useState('Everyday Questions');
  const [focus, setFocus] = useState(null);
  const returnRef = useRef(null);
  const todayQuestion = useMemo(() => getDailyAcademyQuestion(date), [date]);
  const queue = useDailyQuestionQueue({
    userId,
    date,
    connected,
    loaded: !loading && !dailyLoading,
    questions,
    progress,
    todayQuestion,
    remoteIds: daily.academyQuestionIds,
    onError: setError,
  });

  const totalCompleted = useMemo(
    () =>
      questions.filter(
        (question) =>
          progress[question.id]?.completed ||
          (question.id === todayQuestion.id && daily.questionPracticed),
      ).length,
    [questions, progress, todayQuestion.id, daily.questionPracticed],
  );
  const attempted = useMemo(
    () => questions.filter((question) => Number(progress[question.id]?.attemptCount) > 0).length,
    [questions, progress],
  );
  const savedCount = useMemo(
    () => questions.filter((question) => progress[question.id]?.bookmarked).length,
    [questions, progress],
  );

  const openQuestion = useCallback((question, origin) => {
    const element = document.activeElement;
    returnRef.current = element instanceof HTMLElement ? element : null;
    setFocus({ question, origin });
  }, []);
  const closeQuestion = useCallback(() => {
    setFocus(null);
    requestAnimationFrame(() => returnRef.current?.focus());
  }, []);
  const toggleSaved = useCallback(
    (id) => updatePreference(id, { bookmarked: !progress[id]?.bookmarked }),
    [updatePreference, progress],
  );

  // Local drafts persist without a parent setState on every typed character.
  // The Focus workspace handles its own controlled input and calls saveDraft
  // on blur/close. Network updates are never started by keystrokes.
  const cacheDraft = useCallback(
    (id, value) => {
      try {
        localStorage.setItem(safeDraftKey(userId, id), value);
      } catch {
        /* session only */
      }
    },
    [userId],
  );
  const saveDraft = useCallback(
    (id, value) => {
      cacheDraft(id, value);
      if (connected && value !== (progress[id]?.draft || '')) {
        void updatePreference(id, { draft: value });
      }
    },
    [cacheDraft, connected, progress, updatePreference],
  );
  const submitAnswer = useCallback(
    async (question, answer) => {
      const result = await submit(question.id, answer);
      if (!result) return null;
      cacheDraft(question.id, '');
      if (question.id === todayQuestion.id && !daily.questionPracticed) {
        await saveDaily({ questionPracticed: true });
      }
      return result;
    },
    [submit, cacheDraft, todayQuestion.id, daily.questionPracticed, saveDaily],
  );
  const recordAnswer = useCallback(
    (exercise, kind) => {
      if (onPracticeMedia) onPracticeMedia(exercise, kind);
      else onPractice(exercise);
    },
    [onPractice, onPracticeMedia],
  );

  return (
    <LayoutGroup id="munnicato-question-academy">
      <section className={"question-academy" + (["Everyday Questions","Question Tenses"].includes(tab) ? " everyday-question-page" : "")} aria-label="Question Academy">
        <header className="academy-page-heading">
          <div>
            <span className="academy-kicker">LEARN / PRACTICE / REFINE</span>
            <h1>
              Better <em>Questions.</em>
            </h1>
            <p>Learn the questions people actually use in everyday English.</p>
          </div>
          <div className="academy-heading-progress">
            <span className="academy-stat-label">ACADEMY EXERCISE PROGRESS</span>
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
              onClick={() => setTab(name)}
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

        {['Everyday Questions','Question Tenses'].includes(tab) && <EverydayQuestionLibrary key={tab} onPractice={onPractice} tenseOnly={tab === 'Question Tenses'}/>}
        {tab === 'Today' && (
          <AcademyDailyMission
            date={date}
            todayQuestion={todayQuestion}
            queue={queue}
            progress={progress}
            legacyPracticed={daily.questionPracticed}
            reduced={reduced}
            onOpen={openQuestion}
          />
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
        {tab === 'Today' && <QuestionWall questions={EVERYDAY_QUESTIONS} onSelect={q=>onPractice({mode:'impromptu',label:q.title,prompt:q.text})} paused={Boolean(focus)} />}
        {!['Everyday Questions','Question Tenses'].includes(tab) && <QuestionRepository
          questions={questions}
          progress={progress}
          connected={connected}
          tab={tab}
          loading={loading}
          busy={busy}
          importQuestions={importQuestions}
          todayQuestionId={todayQuestion.id}
          legacyPracticed={daily.questionPracticed}
          focusId={focus?.question.id}
          onOpen={openQuestion}
          onSaved={toggleSaved}
          reduced={reduced}
        />}
        <AnimatePresence>
          {focus && (
            <QuestionFocusWorkspace
              key={focus.question.id}
              question={focus.question}
              layoutId={'academy-focus-' + focus.origin + '-' + focus.question.id}
              connected={connected}
              draft={
                cachedDraft(userId, focus.question.id) || progress[focus.question.id]?.draft || ''
              }
              onDraftChange={cacheDraft}
              onDraftBlur={saveDraft}
              onSubmit={submitAnswer}
              loadAttempts={attemptsFor}
              onClose={closeQuestion}
              onPracticeMedia={recordAnswer}
              progress={progress[focus.question.id]}
              saving={busy || dailySaving}
            />
          )}
        </AnimatePresence>
      </section>
    </LayoutGroup>
  );
}
