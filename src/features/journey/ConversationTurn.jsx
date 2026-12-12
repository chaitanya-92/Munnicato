import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, RotateCcw, Square, Timer } from 'lucide-react';
import { LiveVoiceWave } from '../../components/voice/VoiceCapsuleVisual.jsx';
import { clock } from '../../lib/format.js';
import { measureAudioBlob } from '../../lib/audioAnalysis.js';
import useBlobUrl from '../../hooks/useBlobUrl.js';
import useVoiceRecorder from '../../hooks/useVoiceRecorder.js';
import { turnSeconds } from '../../config/speakingRound.js';

export function TakePlayback({ turn, label }) {
  const url = useBlobUrl(turn.blob);
  const player = useRef(null);
  const [seekError, setSeekError] = useState(false);
  const [metrics, setMetrics] = useState(null);
  useEffect(() => {
    let alive = true;
    if (turn.blob)
      measureAudioBlob(turn.blob)
        .then((result) => {
          if (alive) setMetrics(result);
        })
        .catch(() => {});
    return () => {
      alive = false;
    };
  }, [turn.blob]);
  const longest = metrics?.pauses?.reduce((a, b) => (a.duration > b.duration ? a : b), {
    duration: 0,
  });
  async function hearPause() {
    const audio = player.current;
    if (!audio) return;
    try {
      audio.currentTime = Math.max(0, longest.start - 2);
      await audio.play();
      setSeekError(false);
    } catch {
      setSeekError(true);
    }
  }
  return (
    <section className="round-take">
      <div className="round-row">
        <strong>{label}</strong>
        <span>
          {clock(turn.seconds)} · {turn.blob ? 'Local audio' : 'Timer only'}
        </span>
      </div>
      {url && (
        <audio
          ref={player}
          src={url}
          controls
          aria-label={label}
          onPlay={(event) => {
            for (const other of event.currentTarget.closest('dialog').querySelectorAll('audio')) {
              if (other !== event.currentTarget) other.pause();
            }
          }}
        />
      )}
      {metrics && (
        <small>
          {metrics.estimatedSpeechSeconds > 0
            ? 'Estimated gaps over 0.3s · ' +
              metrics.estimatedPauseCount +
              ' (' +
              metrics.estimatedPauseSeconds +
              's total)'
            : 'No clear speech detected. Check the playback volume and microphone.'}
        </small>
      )}
      {longest?.duration >= 1 && (
        <button type="button" className="btn btn-outline btn-sm" onClick={hearPause}>
          Listen around the {longest.duration}s gap at {clock(Math.floor(longest.start))}
        </button>
      )}
      {seekError && <small>Use the playback controls to listen to that moment.</small>}
    </section>
  );
}

function usePrivateTimer(limit) {
  const [start, setStart] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (start === null) return;
    const id = setInterval(() => {
      const seconds = Math.min(limit, Math.floor((performance.now() - start) / 1000));
      setElapsed(seconds);
      if (seconds === limit) {
        setFinished(true);
        setStart(null);
      }
    }, 200);
    return () => clearInterval(id);
  }, [start, limit]);
  return {
    running: start !== null,
    elapsed,
    finished,
    begin: () => setStart(performance.now()),
    end: () => {
      setElapsed(Math.max(1, Math.min(limit, Math.round((performance.now() - start) / 1000))));
      setFinished(true);
      setStart(null);
    },
    reset: () => {
      setStart(null);
      setElapsed(0);
      setFinished(false);
    },
  };
}

export default function ConversationTurn({ index, onContinue, onState }) {
  const limit = turnSeconds[index];
  const mic = useVoiceRecorder({ maxSeconds: limit });
  const timer = usePrivateTimer(limit);
  const timerOnly = timer.running || timer.finished;
  const elapsed = timerOnly ? timer.elapsed : mic.elapsed;
  const active = timer.running || mic.phase === 'recording';
  const finished = timer.finished || mic.phase === 'review';
  const busy = timerOnly || mic.phase !== 'idle';
  const [confirmEnd, setConfirmEnd] = useState(false);
  const ref = useRef(null);
  const turn = { mode: timerOnly ? 'timer' : 'mic', seconds: elapsed, blob: mic.audioBlob };
  useEffect(() => {
    onState({ busy, active });
  }, [busy, active, onState]);
  useEffect(() => {
    if (finished) ref.current?.scrollIntoView({ block: 'nearest' });
  }, [finished]);
  const start = (record) => {
    window.speechSynthesis?.cancel();
    if (record) mic.start();
    else {
      mic.setError('');
      timer.begin();
    }
  };
  function reset() {
    mic.reset();
    timer.reset();
    setConfirmEnd(false);
  }
  return (
    <div className="round-capture" ref={ref}>
      {!finished && (
        <>
          <div className="round-clock" data-recording={mic.phase === 'recording'}>
            <span role="timer" aria-label="Remaining time">
              {clock(limit - elapsed)}
            </span>
            <progress max={limit} value={elapsed} aria-label="Turn progress" />
            <small aria-live="polite">
              {timer.running
                ? 'Timer running'
                : mic.phase === 'recording'
                  ? 'Recording'
                  : mic.phase === 'starting'
                    ? 'Opening mic…'
                    : mic.phase === 'processing'
                      ? 'Preparing…'
                      : 'Time limit'}
            </small>
          </div>
          {mic.phase === 'recording' && (
            <div className="articulation-wave" aria-label="Live microphone activity">
              <LiveVoiceWave stream={mic.stream} active />
            </div>
          )}
          {mic.error && <p role="alert">{mic.error} You can continue using the timer.</p>}
          <div className="round-actions">
            {!busy && (
              <>
                <button type="button" className="btn btn-primary" onClick={() => start(true)}>
                  <Mic size={16} /> Record answer
                </button>
                <button type="button" className="btn btn-outline" onClick={() => start(false)}>
                  <Timer size={16} /> Timer only
                </button>
              </>
            )}
            {mic.phase === 'starting' && (
              <button type="button" className="btn btn-outline" onClick={reset}>
                Cancel microphone
              </button>
            )}
            {active && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={timerOnly ? timer.end : mic.stop}
              >
                <Square size={14} fill="currentColor" />{' '}
                {timerOnly ? 'Finish answer' : 'Stop recording'}
              </button>
            )}
          </div>
          {!busy && (
            <small>
              Audio stays in this window. Timer only lets you speak without a microphone.
            </small>
          )}
        </>
      )}
      {finished && (
        <>
          <TakePlayback
            turn={turn}
            label={['First answer', 'Follow-up answer', 'Second answer'][index]}
          />
          {mic.error && <p role="alert">{mic.error}</p>}
          <div className="round-actions">
            <button type="button" className="btn btn-primary" onClick={() => onContinue(turn)}>
              {['Next question', 'Try the first question again', 'Compare answers'][index]}{' '}
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => (turn.blob ? setConfirmEnd(true) : reset())}
            >
              <RotateCcw size={15} /> Retake
            </button>
          </div>
          {confirmEnd && (
            <div className="round-actions">
              <span>Discard this take?</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
                Discard take
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmEnd(false)}
              >
                Keep it
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
