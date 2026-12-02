import { LayoutGroup } from 'motion/react';
import { SlidingIndicator } from '../../components/motion/PremiumMotion.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import React from 'react';
import { Check, ChevronRight, Pause, Play, Volume2 } from 'lucide-react';
import {
  PRACTICE_STAGES,
  PROJECTION_DRILLS,
  PRONUNCIATION_PASSAGES,
} from '../../config/pronunciation.js';
import { clock } from '../../lib/format.js';
import usePracticeTimer from './usePracticeTimer.js';

export default function PracticeSession({
  lesson,
  active = true,
  voice,
  onPracticeMedia,
  onComplete,
  onBeforeRecord,
}) {
  const timer = usePracticeTimer();
  React.useEffect(()=>{if(!active&&timer.running)timer.toggle();},[active,timer.running]);
  const groupId=React.useId();
  const [hovered,setHovered]=React.useState(null);
  const [passageId, setPassageId] = React.useState(PRONUNCIATION_PASSAGES[0].id);
  const passage = PRONUNCIATION_PASSAGES.find((item) => item.id === passageId);
  const [completed, setCompleted] = React.useState([]);
  function record(media) {
    onBeforeRecord();
    onPracticeMedia(
      {
        mode: 'reading',
        label: 'Pronunciation · ' + lesson.name,
        prompt:
          lesson.sentence +
          '\n\nRead slowly with clear mouth movements, then repeat naturally and with comfortable projection.\n\n' +
          passage.text,
      },
      media,
    );
  }
  return (
    <section className="pron-panel pron-session">
      <div className="pron-panel-heading">
        <h2>Five-minute mouth gym</h2>
        <button type="button" className="btn btn-ghost btn-xs" onClick={() => timer.select(3)}>
          Vocal projection drills
        </button>
        <span className="pron-muted">{completed.length}/5 steps</span>
      </div>
      <LayoutGroup id={groupId+"-steps"}><div className="pron-stage-list" aria-label="Practice steps" onPointerLeave={()=>setHovered(null)}>
        {PRACTICE_STAGES.map((stage, index) => (
          <button
            key={stage.id}
            type="button"
            className={'pron-stage motion-pill-item' + (timer.index === index ? ' is-active' : '')}
            aria-pressed={timer.index === index}
            onPointerEnter={e=>{if(e.pointerType!=='touch')setHovered(index);}}
            onFocus={()=>setHovered(index)} onBlur={()=>setHovered(null)}
            onClick={() => timer.select(index)}
          >
            <SlidingIndicator active={timer.index===index} hovered={hovered===index} rounded={false} radius={8}/>
            <span>
              {completed.includes(stage.id) ? (
                <Check size={14} />
              ) : (
                String(index + 1).padStart(2, '0')
              )}
            </span>
            <strong>{stage.title}</strong>
          </button>
        ))}
      </div></LayoutGroup>
      <div className="pron-stage-work">
        <div className="studio-reveal" key={timer.stage.id}>
          <span className="pron-kicker">Step {timer.index+1} of {PRACTICE_STAGES.length}</span><h3>{timer.stage.title}</h3>
          <p>{timer.stage.instruction}</p>
        </div>
        <div className="pron-timer">
          <strong>{clock(timer.remaining)}</strong>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!timer.remaining}
            onClick={timer.toggle}
          >
            {timer.running ? <Pause size={15} /> : <Play size={15} />}{' '}
            {timer.running ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>
      <progress
        className="progress progress-primary w-full"
        value={timer.stage.seconds - timer.remaining}
        max={timer.stage.seconds}
        aria-label="Elapsed step time"
      />
      {timer.index === 3 && (
        <div className="pron-projection-list">
          {PROJECTION_DRILLS.map((drill) => (
            <div key={drill.id}>
              <strong>{drill.title}</strong>
              <p>{drill.instruction}</p>
            </div>
          ))}
          <p className="pron-muted">
            Project with ease, not a higher pitch. Never shout, force the throat, or keep going
            through pain or hoarseness.
          </p>
        </div>
      )}
      <div className="pron-session-actions">
        <button
          className="btn btn-primary btn-sm"
          type="button"
          onClick={() => {
            const next = Array.from(new Set([...completed, timer.stage.id]));
            setCompleted(next);
            if (next.length === PRACTICE_STAGES.length) {
              onComplete(lesson.id);
              timer.select(0);
              setCompleted([]);
            } else {
              const nextIndex = PRACTICE_STAGES.findIndex((stage) => !next.includes(stage.id));
              timer.select(nextIndex);
            }
          }}
        >
          {completed.length===PRACTICE_STAGES.length-1?'Finish practice':'Mark step complete'} <ChevronRight size={15} />
        </button>
        <span className="pron-muted">Self-reported practice, not a pronunciation score.</span>
      </div>
      <div className="pron-reading">
        <div className="pron-panel-heading">
          <h3>Read aloud & record</h3>
          <SelectControl className="pron-passage-select" size="small" label="Reading passage" value={passageId} onChange={setPassageId} options={PRONUNCIATION_PASSAGES.map(item=>({value:item.id,label:item.title}))}/>
        </div>
        <p className="studio-fade" key={passage.id}>{passage.text}</p>
        <div className="pron-device-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => voice.speak(passage.text)}
          >
            <Volume2 size={15} /> Hear passage
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => record('audio')}>
            Record voice
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => record('video')}>
            Record video
          </button>
        </div>
      </div>
    </section>
  );
}
