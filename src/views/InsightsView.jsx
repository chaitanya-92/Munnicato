import React from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import Heading from '../components/Heading.jsx';
import { PRACTICE_MODES } from '../config/practice.js';
import { totalScore } from '../lib/format.js';
import RecordingComparison from '../components/RecordingComparison.jsx';
import CountUp from '../components/reactbits/CountUp.jsx';
import { getCoachFocus } from '../config/coaching.js';

export default function InsightsView({ records, todays, avg, onPractice }) {
  const focus = getCoachFocus(records);
  return (
    <section id="progress" className="insights-page scroll-mt-20 mt-4 mb-6 max-w-6xl mx-auto">
      <Heading
        small={null}
        title="Progress overview"
        detail="Practice consistency, focused coaching and measurable progress."
      />
      <div className="card bg-base-100 border border-base-300 p-4 mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1">
            <p className="text-xs font-semibold text-primary">CURRENT IMPROVEMENT FOCUS</p>
            <h3 className="font-semibold text-sm mt-1">{focus.skill}</h3>
            <p className="text-xs text-base-content/65 mt-1">{focus.evidence}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onPractice(focus.exercise)}
          >
            Practice {focus.exercise.label}
          </button>
        </div>
      </div>
      <div className="insights-stat-grid grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 ui-cascade">
        {[
          ['Total recordings', records.length],
          ['Recorded today', todays.length + ' / 5'],
          ['AI score average', avg === null ? '—' : avg + '/100'],
          [
            'Practice time',
            Math.floor(records.reduce((a, b) => a + (b.duration || 0), 0) / 60) + ' min',
          ],
        ].map(([k, v]) => (
          <div key={k} className="card bg-base-100 border border-base-300 p-4">
            <p className="text-xs text-base-content/60">{k}</p>
            <b className="text-xl mt-1 tabular-nums">
              {k === 'Total recordings' ? (
                <CountUp to={records.length} duration={1.1} />
              ) : k === 'Recorded today' ? (
                <>
                  <CountUp to={todays.length} duration={1.1} /> / 5
                </>
              ) : k === 'Practice time' ? (
                <CountUp
                  to={Math.floor(records.reduce((a, b) => a + (b.duration || 0), 0) / 60)}
                  suffix=" min"
                  duration={1.1}
                />
              ) : avg !== null ? (
                <CountUp to={avg} suffix="/100" duration={1.1} />
              ) : (
                v
              )}
            </b>
          </div>
        ))}
      </div>
      <div className="insights-panels grid lg:grid-cols-2 gap-4 ui-cascade">
        <div className="card bg-base-100 border border-base-300 p-4">
          <h3 className="font-bold mb-4">Five daily sessions</h3>
          {PRACTICE_MODES.slice(0, 5).map((m) => (
            <div
              key={m.id}
              className={
                'insights-session-row flex justify-between items-center rounded-xl px-4 py-3 mb-2 text-sm ' +
                (todays.some((r) => r.mode === m.id) ? 'is-complete' : 'is-pending')
              }
            >
              <span>{m.name}</span>
              {todays.some((r) => r.mode === m.id) ? (
                <span className="insights-session-status is-done flex gap-1 items-center">
                  <CheckCircle2 size={15} /> Done
                </span>
              ) : (
                <span className="insights-session-status is-todo">To do</span>
              )}
            </div>
          ))}
        </div>
        <div className="card bg-base-100 border border-base-300 p-4">
          <h3 className="font-bold mb-2">Recent feedback</h3>
          <p className="text-xs text-base-content/55 mb-4">
            AI ratings reflect text-based coaching only.
          </p>
          {records.filter((r) => totalScore(r.analysis) != null).length ? (
            <div className="flex items-end h-36 gap-2 border-b border-base-300">
              {records
                .filter((r) => totalScore(r.analysis) != null)
                .slice(0, 12)
                .reverse()
                .map((r) => (
                  <div
                    key={r.id}
                    title={r.title + ': ' + totalScore(r.analysis)}
                    className="bg-primary/70 rounded-t-lg flex-1"
                    style={{ height: totalScore(r.analysis) + '%' }}
                  />
                ))}
            </div>
          ) : (
            <div className="insights-empty-state bg-base-200 rounded-lg h-36 flex flex-col justify-center items-center text-center text-xs text-base-content/65">
              <TrendingUp className="text-primary mb-3" />
              Your first AI analysis will appear here.
            </div>
          )}
        </div>
      </div>
      <div className="mt-4">
        <RecordingComparison records={records} />
      </div>
    </section>
  );
}
