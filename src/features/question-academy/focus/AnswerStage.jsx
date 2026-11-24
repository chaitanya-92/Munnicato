import InlineError from '../../../components/ui/InlineError.jsx';
import AsyncButton from '../../../components/ui/AsyncButton.jsx';
import TextField, { CharacterCount } from '../../../components/ui/TextField.jsx';
import React, { memo } from 'react';
import { Headphones, Info, Send, Video } from 'lucide-react';

/** Isolated stage: only the active practice step renders. */
function AnswerStage({
  question,
  answer,
  setAnswer,
  options,
  isChoice,
  supportsVoice,
  record,
  connected,
  saving,
  localError,
  complete,
  onDraftBlur,
}) {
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
        <TextField className="academy-answer-label" label="Your answer" inputClassName="academy-response-input" type="text" maxLength={2500} value={answer} placeholder="Enter your answer…" onChange={setAnswer} onBlur={()=>onDraftBlur(question.id,answer)}/>
      ) : (
        <TextField className="academy-answer-label" label="Your response" inputClassName="academy-response-textarea" multiline maxLength={2500} rows={6} value={answer} placeholder="A clear, thoughtful response in your own words…" onChange={setAnswer} onBlur={()=>onDraftBlur(question.id,answer)}/>
      )}
      <div className="academy-answer-tools">
        <CharacterCount value={answer} max={2500}/>
        {supportsVoice && (
          <div>
            <button type="button" className="academy-text-button" onClick={() => record('video')}>
              <Video size={15} /> Record video
            </button>
            <button type="button" className="academy-text-button" onClick={() => record('audio')}>
              <Headphones size={15} /> Record audio
            </button>
          </div>
        )}
      </div>
      {!connected && (
        <div className="academy-key-note">
          <Info size={16} /> Sign in with an approved account to save and complete this answer.
        </div>
      )}
      <InlineError message={localError} className="academy-form-error"/>
      <AsyncButton className="btn btn-primary academy-focus-next" disabled={!connected||!answer.trim()} pending={saving} pendingLabel="Submit practice" icon={Send} onClick={complete}>Submit practice</AsyncButton>
    </div>
  );
}
export default memo(AnswerStage);
