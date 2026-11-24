import React, { memo } from 'react';
import { Headphones, Info, Send, Video } from 'lucide-react';

/** Isolated stage: only the active practice step renders. */
function AnswerStage({ question, answer, setAnswer, options, isChoice, supportsVoice, record, connected, saving, localError, complete, onDraftBlur }) {
  return (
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
  );
}
export default memo(AnswerStage);
