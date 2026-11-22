import React from 'react';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import Heading from '../components/Heading.jsx';
import { PRACTICE_MODES } from '../config/practice.js';
import { totalScore } from '../lib/format.js';
import RecordingComparison from '../components/RecordingComparison.jsx';
import { getCoachFocus } from '../config/coaching.js';

export default function InsightsView({ records, todays, avg, onPractice }) {
  const focus = getCoachFocus(records);
  return (
    <section id="progress" className="scroll-mt-28 mt-9 mb-16">
      <Heading
        small="02 / YOUR GROWTH"
        title="Progress overview"
        detail="Measure consistency and celebrate small improvements."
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          ['Total recordings', records.length],
          ['Recorded today', todays.length + ' / 5'],
          ['AI score average', avg === null ? '—' : avg + '/100'],
          [
            'Practice time',
            Math.floor(records.reduce((a, b) => a + (b.duration || 0), 0) / 60) + ' min',
          ],
        ].map(([k, v]) => (
          <div key={k} className="card bg-white border border-pink-100 p-5">
            <p className="text-xs text-[#987d8b]">{k}</p>
            <b className="text-3xl mt-3">{v}</b>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card bg-white border border-pink-100 p-6">
          <h3 className="font-bold mb-4">Five daily sessions</h3>
          {PRACTICE_MODES.slice(0, 5).map((m) => (
            <div
              key={m.id}
              className="flex justify-between items-center bg-pink-50 rounded-xl px-4 py-3 mb-2 text-sm"
            >
              <span>{m.name}</span>
              {todays.some((r) => r.mode === m.id) ? (
                <span className="text-success flex gap-1 items-center">
                  <CheckCircle2 size={15} /> Done
                </span>
              ) : (
                <span className="text-[#ad96a5]">To do</span>
              )}
            </div>
          ))}
        </div>
        <div className="card bg-white border border-pink-100 p-6">
          <h3 className="font-bold mb-2">Recent feedback</h3>
          <p className="text-xs text-[#9a8290] mb-4">
            AI ratings reflect text-based coaching only.
          </p>
          {records.filter((r) => totalScore(r.analysis) != null).length ? (
            <div className="flex items-end h-44 gap-2 border-b border-pink-100">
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
            <div className="bg-pink-50 rounded-xl h-44 flex flex-col justify-center items-center text-center text-sm text-[#967e8c]">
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
