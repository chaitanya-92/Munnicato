import React, { memo } from 'react';
import { ArrowRight, BookOpen, Info } from 'lucide-react';

/** Isolated stage: only the active practice step renders. */
function UnderstandStage({ question, unverified, reveal, setReveal, setStage }) {
  return (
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
  );
}
export default memo(UnderstandStage);
