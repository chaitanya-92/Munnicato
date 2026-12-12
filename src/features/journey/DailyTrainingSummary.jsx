import React, { useState } from 'react';
import { ArrowRight, AudioLines, Check, RotateCcw } from 'lucide-react';
import { Panel } from '../../components/ui/Panel.jsx';
import { CYCLE_DAYS, tasksForDay } from '../../config/learningJourney.js';
import { TRAINING_VERSION } from '../../config/dailyTraining.js';
import { dueCards } from '../../config/dailyRecall.js';
import { sceneFor, suggestedOffset, suggestedTrack } from '../../config/speakingRound.js';
import { tracks } from '../../data/conversationRounds.js';
import SpeakingRound from './SpeakingRound.jsx';
import RecallSession from './RecallSession.jsx';

export default function DailyTrainingSummary({
  day,
  count,
  skipped = 0,
  total,
  save,
  saving,
  error,
  inlineBusy,
  onPendingChange,
}) {
  const [open, setOpen] = useState(null);
  const minutes = Object.values(day.minutes).reduce((sum, n) => sum + n, 0);
  const modern = day.curriculumVersion === TRAINING_VERSION;
  const rounds = day.speakingRounds?.length || 0;
  const track = suggestedTrack(day);
  const remaining = dueCards(day).length;
  const props = { day, save, saving, error, onPendingChange, onClose: () => setOpen(null) };
  return (
    <Panel
      as="section"
      className="daily-training-summary daily-start"
      aria-label="Today's training summary"
    >
      <div className="daily-training-context">
        <span className="journey-kicker">
          Day {day.number} · Week {day.week} of {CYCLE_DAYS / 7} · Cycle {day.cycle}
        </span>
        <h2>{day.theme}</h2>
        <div className="daily-start-progress">
          <div className="daily-segments" aria-hidden="true">
            {tasksForDay(day).map((key) => (
              <i
                key={key}
                data-status={
                  day.progress[key]?.done
                    ? 'done'
                    : day.progress[key]?.skipped
                      ? 'skipped'
                      : 'pending'
                }
              />
            ))}
          </div>
          <span>
            {count} / {total} completed{skipped > 0 ? ' · ' + skipped + ' skipped' : ''}
          </span>
        </div>
        <span className="journey-meta">
          {day.bandLabel} · {minutes} min plan
        </span>
      </div>
      {modern && (
        <div className="daily-speaking-entry">
          <div className="daily-speaking-info">
            <span className="journey-kicker">
              {rounds ? (
                <>
                  <Check size={14} /> {rounds} {rounds === 1 ? 'conversation' : 'conversations'}{' '}
                  saved
                </>
              ) : (
                <>
                  <AudioLines size={16} /> Speaking warm-up · 5 min
                </>
              )}
            </span>
            <strong>{sceneFor(day, track, suggestedOffset(day, track)).title}</strong>
            <span className="journey-meta">
              {tracks[track].label} · Answer, follow up and retry
            </span>
          </div>
          <div className="daily-start-buttons">
            <button
              className="btn btn-primary btn-sm"
              type="button"
              disabled={inlineBusy || saving}
              onClick={() => setOpen('round')}
            >
              {rounds ? 'Practise again' : 'Start speaking'} <ArrowRight size={15} />
            </button>
            {remaining > 0 && (
              <button
                className="btn btn-outline btn-sm"
                type="button"
                disabled={inlineBusy || saving}
                onClick={() => setOpen('recall')}
              >
                <RotateCcw size={14} /> Review {remaining} {remaining === 1 ? 'card' : 'cards'}
              </button>
            )}
          </div>
        </div>
      )}
      {open === 'round' && <SpeakingRound {...props} />}
      {open === 'recall' && <RecallSession {...props} />}
    </Panel>
  );
}
