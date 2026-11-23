import React, { memo } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';

/** Isolated stage: only the active practice step renders. */
function ReviewStage({ attemptLoading, attempts, setStage, setSubmission, setAnswer, onDraftChange, question, close }) {
  return (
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
  );
}
export default memo(ReviewStage);
