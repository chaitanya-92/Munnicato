import React from 'react';
import {
  focusOptions,
  outcomes,
  roundSeconds,
  recentPractice,
} from '../../config/speakingRound.js';
import { clock } from '../../lib/format.js';

export default function PracticeSummary({ day, localOnly = false }) {
  const rounds = day.speakingRounds || [];
  const cards =
    day.reviewedCards ?? day.reviewDeck?.filter((c) => c.reviewedOn === day.number).length;
  if (!rounds.length && !cards) return null;
  const seconds = rounds.reduce((sum, r) => sum + roundSeconds(r), 0);
  return (
    <section className="round-summary">
      <div className="round-row">
        <strong>{localOnly ? 'Session summary' : 'Extra practice'}</strong>
        <small>
          {rounds.length > 0 && clock(seconds) + ' timed'}
          {rounds.length > 0 && cards > 0 ? ' · ' : ''}
          {cards > 0 && cards + ' reviewed'}
        </small>
      </div>
      {rounds.map((round) => (
        <div key={round.id} className="round-result">
          <div className="round-row">
            <strong>{round.title}</strong>
            <small>{clock(roundSeconds(round))}</small>
          </div>
          <p>
            {focusOptions[round.focus].label} · You rated the retry “{outcomes[round.outcome]}”
          </p>
        </div>
      ))}
      {rounds.length > 0 && (
        <p>
          <b>Try today</b> · {focusOptions[rounds.at(-1).focus].action}
        </p>
      )}
    </section>
  );
}

export function RecentPractice({ history }) {
  const stats = recentPractice(history);
  if (!stats.count && !stats.cards) return null;
  return (
    <section className="round-summary">
      <h3>{stats.days === 1 ? 'This practice day' : 'Last ' + stats.days + ' practice days'}</h3>
      <div className="round-stats">
        <div>
          <strong>
            {stats.active} / {stats.days}
          </strong>
          Days with conversations
        </div>
        <div>
          <strong>{stats.count}</strong>Conversations
        </div>
        <div>
          <strong>{clock(stats.seconds)}</strong>Timed answers
        </div>
        <div>
          <strong>{stats.cards}</strong>Review cards
        </div>
      </div>
      {!!stats.count && (
        <>
          <strong>Retries you rated clearer</strong>
          {stats.skills.map(({ focus, attempts, clearer }) => (
            <div key={focus} className="round-trend">
              <span>{focusOptions[focus].label}</span>
              <progress
                aria-label={focusOptions[focus].label + ' retries rated clearer'}
                max={attempts}
                value={clearer}
              />
              <span>
                {clearer} / {attempts}
              </span>
            </div>
          ))}
          <small>These are your self-reviews. Timers include pauses.</small>
        </>
      )}
    </section>
  );
}
