import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
  const reduced = useReducedMotion();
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
      className="academy-focus-overlay"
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
        layoutId={layoutId}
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
              <h2>{question.text}</h2>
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
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
              >
                {stage === 0 && (
                  <div className="academy-understand">
                    <span className="academy-kicker">01 / UNDERSTAND</span>
                    <h3>Build the intention before the answer.</h3>
                    <p>
                      {question.pattern
                        ? 'Understand the difference between the vague question and a clear, purposeful structure.'
                        : 'Read the prompt and decide what a clear, relevant answer should communicate.'}
                    </p>
                    {question.weak && (
                      <div className="academy-contrast">
                        <div>
                          <small>INSTEAD OF</small>
                          <p>“{question.weak}”</p>
                        </div>
                        <div>
                          <small>BETTER STRUCTURE</small>
                          <p>{question.pattern}</p>
                        </div>
                      </div>
                    )}
                    {question.example && (
                      <div className="academy-example">
                        <button
                          type="button"
                          onClick={() => setReveal((old) => !old)}
                          aria-expanded={reveal}
                          className="academy-text-button"
                        >
                          <BookOpen size={15} /> {reveal ? 'Hide example' : 'Reveal an example'}
                        </button>
                        {reveal && <p>“{question.example}”</p>}
                      </div>
                    )}
                    {unverified && question.type !== 'communication' && (
                      <div className="academy-key-note">
                        <Info size={16} /> No verified answer key is available for this exercise.
                        Submissions are tracked without automatic grading.
                      </div>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary academy-focus-next"
                      onClick={() => setStage(1)}
                    >
                      Write your answer <ArrowRight size={17} />
                    </button>
                  </div>
                )}
                {stage === 1 && (
                  <div className="academy-answer">
                    <span className="academy-kicker">02 / ANSWER</span>
                    <h3>Work through your response.</h3>
                    <p>Take your time. Drafts remain available when you return to this question.</p>
                    {isChoice ? (
                      <fieldset className="academy-choices">
                        <legend>Select one response</legend>
                        {options.map((option, index) => (
                          <label
                            key={index}
                            className={'academy-choice' + (answer === option ? ' is-selected' : '')}
                          >
                            <input
                              type="radio"
                              name="academy-choice"
                              checked={answer === option}
                              onChange={() => setAnswer(option)}
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </fieldset>
                    ) : question.type === 'fill-blank' ? (
                      <label className="academy-answer-label">
                        Your answer
                        <input
                          className="input input-bordered academy-response-input"
                          type="text"
                          maxLength={2500}
                          value={answer}
                          placeholder="Enter your answer…"
                          onChange={(event) => setAnswer(event.target.value)}
                          onBlur={() => onDraftBlur(question.id, answer)}
                        />
                      </label>
                    ) : (
                      <label className="academy-answer-label">
                        Your response
                        <textarea
                          className="textarea textarea-bordered academy-response-textarea"
                          maxLength={2500}
                          rows={6}
                          value={answer}
                          placeholder="A clear, thoughtful response in your own words…"
                          onChange={(event) => setAnswer(event.target.value)}
                          onBlur={() => onDraftBlur(question.id, answer)}
                        />
                      </label>
                    )}
                    <div className="academy-answer-tools">
                      <span>{answer.length}/2500 characters</span>
                      {supportsVoice && (
                        <div>
                          <button
                            type="button"
                            className="academy-text-button"
                            onClick={() => record('video')}
                          >
                            <Video size={15} /> Record video
                          </button>
                          <button
                            type="button"
                            className="academy-text-button"
                            onClick={() => record('audio')}
                          >
                            <Headphones size={15} /> Record audio
                          </button>
                        </div>
                      )}
                    </div>
                    {!connected && (
                      <div className="academy-key-note">
                        <Info size={16} /> Sign in with an approved account to save and complete
                        this answer.
                      </div>
                    )}
                    {localError && (
                      <p role="alert" className="academy-form-error">
                        {localError}
                      </p>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary academy-focus-next"
                      disabled={!connected || saving || !answer.trim()}
                      onClick={complete}
                    >
                      {saving ? (
                        <span className="loading loading-spinner loading-xs" />
                      ) : (
                        <Send size={15} />
                      )}
                      Submit practice
                    </button>
                  </div>
                )}
                {stage === 2 && (
                  <div className="academy-feedback">
                    <span className="academy-kicker">03 / FEEDBACK</span>
                    <div className="academy-feedback-hero">
                      <CheckCircle2 size={24} />
                      <div>
                        <h3>Practice submitted.</h3>
                        <p>Your response has been saved to your personal attempt history.</p>
                      </div>
                    </div>
                    {submission?.correctness === true || submission?.correctness === false ? (
                      <div
                        className={
                          'academy-graded-note' +
                          (submission.correctness ? ' is-correct' : ' is-incorrect')
                        }
                      >
                        {submission.correctness ? <CheckCircle2 size={20} /> : <Info size={20} />}
                        <div>
                          <strong>
                            {submission.correctness
                              ? 'Matches the verified reference.'
                              : 'Compare with the verified reference.'}
                          </strong>
                          <p>Reference answer: {submission.referenceAnswer}</p>
                          {submission.explanation && <p>{submission.explanation}</p>}
                          <small>Verification source: {submission.verificationSource}</small>
                        </div>
                      </div>
                    ) : (
                      <div className="academy-key-note">
                        <Info size={16} />
                        {question.type === 'communication' || question.type === 'expression'
                          ? 'Automatic writing feedback is not configured. No confidence, pronunciation or quality scores have been inferred.'
                          : 'No verified answer key is connected for this exercise. Your response is saved without a correctness label.'}
                      </div>
                    )}
                    <div className="academy-submitted-answer">
                      <small>YOUR SUBMISSION</small>
                      <p>{submission?.response || answer}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary academy-focus-next"
                      onClick={() => setStage(3)}
                    >
                      Review attempts <ArrowRight size={16} />
                    </button>
                  </div>
                )}
                {stage === 3 && (
                  <div className="academy-review">
                    <span className="academy-kicker">04 / REVIEW</span>
                    <h3>Learn from repetition.</h3>
                    <p>
                      Compare how you approached this question over time. No unverified scores are
                      displayed.
                    </p>
                    <div className="academy-attempts academy-scroll">
                      {attemptLoading ? (
                        <span
                          className="loading loading-spinner loading-sm"
                          role="status"
                          aria-label="Loading attempts"
                        />
                      ) : attempts.length ? (
                        attempts.map((attempt) => (
                          <article key={attempt.id} className="academy-attempt">
                            <time>{new Date(attempt.createdAt).toLocaleString()}</time>
                            {attempt.correctness != null && (
                              <span
                                className={
                                  'academy-attempt-mark' +
                                  (attempt.correctness ? ' is-right' : ' is-wrong')
                                }
                              >
                                {attempt.correctness
                                  ? 'Matches verified key'
                                  : 'Review verified reference'}
                              </span>
                            )}
                            <p>{attempt.response}</p>
                            {attempt.referenceAnswer && attempt.correctness === false && (
                              <small>Verified reference: {attempt.referenceAnswer}</small>
                            )}
                          </article>
                        ))
                      ) : (
                        <p className="academy-empty-note">No previous saved attempts.</p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary academy-focus-next"
                      onClick={() => {
                        setStage(1);
                        setSubmission(null);
                        setAnswer('');
                        onDraftChange(question.id, '');
                      }}
                    >
                      <RotateCcw size={16} /> Try again
                    </button>
                    <button type="button" className="academy-text-button" onClick={close}>
                      <ArrowLeft size={15} /> Back to library
                    </button>
                  </div>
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
