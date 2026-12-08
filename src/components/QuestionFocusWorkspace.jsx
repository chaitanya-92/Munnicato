import FavouriteButton from './ui/FavouriteButton.jsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {useStudioMotion} from './motion/StudioMotionPolicy.jsx';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Headphones,
  Info,
  Mic2,
  RotateCcw,
  Send,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';

import UnderstandStage from '../features/question-academy/focus/UnderstandStage.jsx';
import AnswerStage from '../features/question-academy/focus/AnswerStage.jsx';
import FeedbackStage from '../features/question-academy/focus/FeedbackStage.jsx';
import ReviewStage from '../features/question-academy/focus/ReviewStage.jsx';

const STAGES = ['Understand', 'Answer', 'Feedback', 'Review'];
const MOTION = { type: 'spring', stiffness: 390, damping: 35 };

export default function QuestionFocusWorkspace({
  question,
  layoutId,
  connected,
  draft,
  onDraftChange,
  onDraftBlur,
  onSubmit,
  loadAttempts,
  onClose,
  onPracticeMedia,
  progress,
  saving,
}) {
  const policy=useStudioMotion(),reduced=policy.disabled;
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  // Input state stays inside the workspace; the 70-question repository never
  // re-renders for a single keystroke.
  const [answer, setAnswer] = useState(draft);
  const [stage, setStage] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const [submission, setSubmission] = useState(null);
  const [attemptLoading, setAttemptLoading] = useState(true);
  const [localError, setLocalError] = useState('');
  const didSubmit = Boolean(submission);

  useEffect(() => {
    const timer = window.setTimeout(() => onDraftChange(question.id, answer), 220);
    return () => window.clearTimeout(timer);
  }, [answer, onDraftChange, question.id]);

  const answerRef = useRef(answer);
  const submissionRef = useRef(submission);
  answerRef.current = answer;
  submissionRef.current = submission;
  const close = useCallback(() => {
    if (!submissionRef.current) onDraftBlur(question.id, answerRef.current);
    onClose();
  }, [onClose, onDraftBlur, question.id]);

  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key !== 'Tab') return;
      const nodes = [
        ...(panelRef.current?.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])',
        ) || []),
      ].filter((element) => element.getClientRects().length);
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
      document.body.style.overflow = old;
      document.removeEventListener('keydown', onKey);
    };
  }, [close]);

  useEffect(() => {
    let alive = true;
    setAttemptLoading(true);
    loadAttempts(question.id).then((items) => {
      if (alive) {
        setAttempts(items);
        setAttemptLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, [question.id, loadAttempts]);

  async function complete() {
    setLocalError('');
    if (!answer.trim()) {
      setLocalError('Add a response before you submit this practice.');
      return;
    }
    const result = await onSubmit(question, answer);
    if (!result) return;
    setSubmission(result.attempt);
    setAnswer('');
    onDraftChange(question.id, '');
    setAttempts((current) => [result.attempt, ...current].slice(0, 20));
    setStage(2);
  }

  function record(mediaType) {
    // Leaving for the recorder must preserve the unsent answer, but submitting
    // must not race against a blur-triggered draft PATCH request.
    onDraftBlur(question.id, answer);
    onPracticeMedia(
      {
        id: question.id,
        label: question.title,
        mode: 'free',
        prompt:
          'Practice answering this question clearly: ' +
          question.text +
          (question.pattern ? ' Suggested structure: ' + question.pattern : ''),
      },
      mediaType,
    );
  }

  const options = question.options || [];
  const supportsVoice = question.type === 'communication' || question.type === 'expression';
  const isChoice = question.type === 'multiple-choice';
  const completedCount = progress?.attemptCount || 0;
  const unverified = !question.keyVerified || question.answerKey == null;
  return createPortal(
    <motion.div
      className="academy-focus-overlay" data-studio-motion={reduced?'off':'on'} style={policy.css}
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.18 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <motion.section
        ref={panelRef}
        layoutId={reduced?undefined:layoutId}
        transition={reduced ? { duration: 0 } : MOTION}
        role="dialog"
        aria-modal="true"
        aria-label={'Practice: ' + question.title}
        className="academy-focus-panel"
      >
        <header className="academy-focus-top">
          <div className="academy-focus-identity">
            <span className="academy-kicker">QUESTION ACADEMY / FOCUS WORKSPACE</span>
            <span className="academy-focus-subtitle">
              {question.category} · {question.topic} · {question.difficulty}
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="academy-icon-action"
            onClick={close}
            aria-label="Return to Question Academy"
          >
            <X size={20} />
          </button>
        </header>
        <div className="academy-focus-layout">
          <aside className="academy-focus-rail" aria-label="Practice steps">
            <span className="academy-rail-caption">YOUR PRACTICE</span>
            <ol>
              {STAGES.map((label, index) => (
                <li key={label}>
                  <button
                    type="button"
                    className={
                      'academy-step' +
                      (stage === index ? ' is-active' : '') +
                      (index < stage ? ' is-past' : '')
                    }
                    aria-current={stage === index ? 'step' : undefined}
                    disabled={index > 1 && !didSubmit}
                    onClick={() => setStage(index)}
                  >
                    <span>
                      {index < stage ? <Check size={13} /> : String(index + 1).padStart(2, '0')}
                    </span>
                    <strong>{label}</strong>
                  </button>
                </li>
              ))}
            </ol>
            <div className="academy-focus-sidebar-note">
              <ShieldCheck size={16} />
              <p>
                Only a submitted response counts as practice. Opening a card or example does not.
              </p>
            </div>
          </aside>
          <div className="academy-focus-main">
            <div className="academy-focus-question">
              <span className="academy-kicker">YOUR QUESTION</span>
              <div className="muni-favourite-heading"><h2>{question.text}</h2><FavouriteButton kind="question" item={question}/></div>
              <div className="academy-focus-meta">
                <span>{question.type.replace('-', ' ')}</span>
                <span>{question.source}</span>
                {completedCount > 0 && (
                  <span>
                    {completedCount} saved {completedCount === 1 ? 'attempt' : 'attempts'}
                  </span>
                )}
              </div>
            </div>
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={stage}
                className="academy-focus-stage"
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                {stage === 0 && (
                  <UnderstandStage
                    question={question}
                    unverified={unverified}
                    reveal={reveal}
                    setReveal={setReveal}
                    setStage={setStage}
                  />
                )}
                {stage === 1 && (
                  <AnswerStage
                    question={question}
                    answer={answer}
                    setAnswer={setAnswer}
                    options={options}
                    isChoice={isChoice}
                    supportsVoice={supportsVoice}
                    record={record}
                    connected={connected}
                    saving={saving}
                    localError={localError}
                    complete={complete}
                    onDraftBlur={onDraftChange}
                  />
                )}
                {stage === 2 && (
                  <FeedbackStage
                    submission={submission}
                    question={question}
                    answer={answer}
                    setStage={setStage}
                  />
                )}
                {stage === 3 && (
                  <ReviewStage
                    attemptLoading={attemptLoading}
                    attempts={attempts}
                    setStage={setStage}
                    setSubmission={setSubmission}
                    setAnswer={setAnswer}
                    onDraftChange={onDraftChange}
                    question={question}
                    close={close}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  );
}
