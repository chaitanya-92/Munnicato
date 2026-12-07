import {useFavourites} from '../components/ui/FavouriteButton.jsx';
import {favouriteItem} from '../config/favourites.js';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import { AnimatedNavGroup } from '../components/motion/PremiumMotion.jsx';
import EverydayQuestionLibrary from '../features/question-academy/EverydayQuestionLibrary.jsx';
import { EVERYDAY_QUESTIONS } from '../config/everydayQuestions.js';
import '../styles/question-coaching-premium.css';
import AskFollowUpPractice from '../features/question-academy/AskFollowUpPractice.jsx';
import QuestionWall from '../features/question-academy/QuestionWall.jsx';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup } from 'motion/react';
import {useStudioMotion} from '../components/motion/StudioMotionPolicy.jsx';
import { BookOpen, History, Info, X } from 'lucide-react';
import { getDailyAcademyQuestion } from '../config/questionAcademy.js';
import useDailyLearning from '../hooks/useDailyLearning.js';
import useQuestionAcademy from '../hooks/useQuestionAcademy.js';
import QuestionFocusWorkspace from '../components/QuestionFocusWorkspace.jsx';
import AcademyDailyMission from '../features/question-academy/AcademyDailyMission.jsx';
import QuestionRepository from '../features/question-academy/QuestionRepository.jsx';
import useDailyQuestionQueue from '../features/question-academy/useDailyQuestionQueue.js';
import { cachedDraft, safeDraftKey } from '../features/question-academy/questionUtils.js';

const TABS = ['Ask & Follow Up', 'Everyday Questions', 'Question Tenses', 'Today', 'Question Library', 'Grammar Book', 'Revision'];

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
  onOpenLibrary,
}) {
  const favourites=useFavourites();
  const reduced = useStudioMotion().disabled;
  const {
    date,
    state: daily,
    loading: dailyLoading,
    saving: dailySaving,
    save: saveDaily,
  } = useDailyLearning(connected);
  const {
    questions,
    progress:rawProgress,
    loading,
    busy,
    error,
    setError,
    updatePreference,
    submit,
    attemptsFor,
    importQuestions,
  } = useQuestionAcademy(connected);
  const progress=useMemo(()=>favourites?{...rawProgress,...Object.fromEntries(questions.map(q=>[q.id,{...rawProgress[q.id],bookmarked:Boolean(favourites.entries[favouriteItem('question',q)?.id])}]))}:rawProgress,[questions,rawProgress,favourites]);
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
    (id) => {if(favourites){const q=questions.find(x=>x.id===id);return favourites.toggle(favouriteItem('question',q));}return updatePreference(id, { bookmarked: !progress[id]?.bookmarked });},
    [updatePreference, progress, favourites, questions],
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
        <WorkspacePageHeader className="academy-page-heading" title="Better Questions" description="Learn thoughtful questions and natural follow-ups for everyday conversations." actions={<><WorkspaceCount label="completed" value={totalCompleted+" / "+questions.length} detail={attempted+" attempted · "+savedCount+" saved"}/><button type="button" className="btn btn-outline btn-sm" onClick={onOpenLibrary}><BookOpen size={15}/> Full library &amp; daily goals</button></>}/>

        <AnimatedNavGroup className="academy-tabs" ariaLabel="Question Academy views" items={TABS.map(value=>({value,label:value}))} value={tab} onChange={setTab} activeClassName="is-active" rounded={false} scroll/>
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

        {tab==='Ask & Follow Up'&&<AskFollowUpPractice onPracticeMedia={onPracticeMedia}/>}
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
        {!['Ask & Follow Up','Everyday Questions','Question Tenses'].includes(tab) && <QuestionRepository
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
