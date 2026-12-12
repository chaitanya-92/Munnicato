import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Lightbulb, Shuffle } from 'lucide-react';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import { tracks } from '../../data/conversationRounds.js';
import {
  focusOptions,
  latestRound,
  outcomes,
  sceneFor,
  suggestedOffset,
  suggestedFocus,
  suggestedTrack,
  roundSeconds,
} from '../../config/speakingRound.js';
import { clock } from '../../lib/format.js';
import { ListenButton } from './JourneyControls.jsx';
import PracticeDialog from './PracticeDialog.jsx';
import ConversationTurn, { TakePlayback } from './ConversationTurn.jsx';

const steps = ['Answer', 'Follow-up', 'Retry', 'Reflect'];
const idle = { active: false, busy: false };

function coachingCue(level, index) {
  if (index === 1)
    return 'Pause for a beat. Address the new question directly, then add one relevant detail.';
  if (/^A/.test(level)) return 'Try two short sentences. Give your answer, then explain why.';
  if (/^C/.test(level))
    return 'Lead with your answer. Consider the other person’s perspective and close with a clear takeaway.';
  return 'Give your answer first. Add one reason and a real example.';
}

function ChoiceBar({ label, options, value, onSelect }) {
  return (
    <div className="round-choices" role="group" aria-label={label}>
      {Object.entries(options).map(([key, option]) => (
        <button type="button" key={key} aria-pressed={value === key} onClick={() => onSelect(key)}>
          {option.label || option}
        </button>
      ))}
    </div>
  );
}

function CompareAnswers({ turns, focus, outcome, setOutcome, saving, error, submit, localOnly }) {
  return (
    <>
      <h2>What changed on the retry?</h2>
      <div className="round-compare">
        <TakePlayback label="First answer" turn={turns[0]} />
        <TakePlayback label="Second answer" turn={turns[2]} />
      </div>
      {(turns[0].blob || turns[2].blob) && (
        <small>
          Gaps are estimated from quiet moments. A deliberate pause can help the listener.
        </small>
      )}
      <p>{focusOptions[focus].check}</p>
      <ChoiceBar
        label="How the retry felt"
        options={outcomes}
        value={outcome}
        onSelect={setOutcome}
      />
      {outcome && (
        <div className="round-note">
          <strong>{outcome === 'clearer' ? 'Try it today' : 'For your next attempt'}</strong>
          <p>
            {outcome === 'clearer'
              ? focusOptions[focus].action
              : focusOptions[focus].cue + ' Start with just 15 seconds.'}
          </p>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      <AsyncButton
        className="btn btn-primary"
        disabled={!outcome}
        pending={saving}
        pendingLabel="Saving…"
        onClick={submit}
      >
        {localOnly ? 'Finish practice' : 'Save conversation'}
      </AsyncButton>
      <small>
        {localOnly
          ? 'Only this page keeps your summary. Reloading clears it. Closing this exercise removes the audio.'
          : 'Only the scenario, timing, practice modes and self-review are saved to your history. Closing removes the audio.'}
      </small>
    </>
  );
}

export default function SpeakingRound({
  day,
  save,
  saving,
  error,
  onPendingChange,
  onClose,
  localOnly = false,
}) {
  const [track, setTrack] = useState(() => suggestedTrack(day));
  const [offset, setOffset] = useState(() => suggestedOffset(day, track));
  const [turns, setTurns] = useState([]);
  const [focus, setFocus] = useState(() => suggestedFocus(day));
  const [outcome, setOutcome] = useState('');
  const [saved, setSaved] = useState(false);
  const [state, setState] = useState(idle);
  const [id] = useState(
    () =>
      globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2),
  );
  const body = useRef(null);
  const index = turns.length;
  const scene = sceneFor(day, track, offset);
  const question = index === 1 ? scene.followUp : scene.question;
  const last = latestRound(day);
  const dirty = !saved && (index > 0 || state.busy);
  const cue = focusOptions[focus];
  useEffect(() => {
    const el = body.current;
    el.closest('dialog').scrollTop = 0;
    if (index > 0) el.focus({ preventScroll: true });
  }, [index, saved]);
  const submit = async () => {
    const details = turns.map(({ seconds, mode }) => ({ seconds, mode }));
    if (await save({ type: 'round', id, track, offset, focus, outcome, turns: details }))
      setSaved(true);
  };
  return (
    <PracticeDialog
      title={localOnly ? 'Speaking practice · No account' : 'Speaking practice'}
      {...{ dirty, saving, onPendingChange, onClose }}
    >
      <div className="round-body" ref={body} tabIndex={-1}>
        {saved ? (
          <div className="round-finish" role="status">
            <CheckCircle2 size={36} />
            <h2>{localOnly ? 'Practice complete' : 'Conversation saved'}</h2>
            <p>
              {scene.title} · {clock(roundSeconds({ turns }))} timed · {outcomes[outcome]} on retry
            </p>
            <div className="round-note">
              <strong>Take it into a real conversation</strong>
              <p>{cue.action}</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              {localOnly ? 'See session summary' : 'Back to daily practice'}
            </button>
          </div>
        ) : (
          <>
            <ol className="round-steps" aria-label="Speaking steps">
              {steps.map((label, i) => (
                <li
                  key={label}
                  aria-current={i === index ? 'step' : undefined}
                  data-complete={i < index}
                >
                  <span>{i < index ? <Check size={12} /> : i + 1}</span>
                  {label}
                </li>
              ))}
            </ol>
            {index < 3 ? (
              <React.Fragment key={index}>
                {index === 0 && !state.busy && (
                  <ChoiceBar
                    label="Choose a situation"
                    options={tracks}
                    value={track}
                    onSelect={(key) => {
                      setTrack(key);
                      setOffset(suggestedOffset(day, key));
                    }}
                  />
                )}
                <div className="round-prompt">
                  <div className="round-row">
                    <span className="journey-kicker">
                      {tracks[track].partner} · {index === 1 ? 'Follow-up' : scene.title}
                    </span>
                    {index === 0 && !state.busy && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setOffset((offset + 1) % tracks[track].scenes.length)}
                      >
                        <Shuffle size={14} /> New prompt
                      </button>
                    )}
                  </div>
                  <h2>{question}</h2>
                  {!state.active && <ListenButton compact text={question} />}
                </div>
                {index === 2 ? (
                  <div className="round-note">
                    <strong>Choose one thing to change</strong>
                    {!state.busy && (
                      <ChoiceBar
                        label="Retry focus"
                        options={focusOptions}
                        value={focus}
                        onSelect={setFocus}
                      />
                    )}
                    <p>{cue.cue}</p>
                  </div>
                ) : (
                  <p>
                    {index === 0 && last && last.outcome !== 'clearer'
                      ? 'From your last practice · ' + cue.cue
                      : coachingCue(day.level, index)}
                  </p>
                )}
                {!state.active && index !== 1 && (
                  <details className="round-example" key={scene.title}>
                    <summary>
                      <Lightbulb size={15} />
                      {index === 2 ? 'Compare with a sample answer' : 'Need a starting point?'}
                    </summary>
                    <p>
                      {index === 2
                        ? scene.model
                        : scene.model.match(/^[^.!?]+[.!?]/)?.[0] || scene.model}
                    </p>
                    <small>Use your own experience and words.</small>
                  </details>
                )}
                <ConversationTurn
                  index={index}
                  onState={setState}
                  onContinue={(turn) => {
                    setState(idle);
                    setTurns((old) => [...old, turn]);
                  }}
                />
                {index === 0 && !state.busy && (
                  <small>
                    Scripted conversation · About 5 minutes with listening and reflection.
                  </small>
                )}
              </React.Fragment>
            ) : (
              <CompareAnswers
                {...{ turns, focus, outcome, setOutcome, saving, error, submit, localOnly }}
              />
            )}
          </>
        )}
      </div>
    </PracticeDialog>
  );
}
