import React, { memo } from 'react';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';

/** Isolated stage: only the active practice step renders. */
function FeedbackStage({ submission, question, answer, setStage }) {
  return (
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
  );
}
export default memo(FeedbackStage);
