import React from 'react';
import AppModal from './AppModal.jsx';
import { X, ExternalLink, Trash2, Pencil } from 'lucide-react';
import Bar from './Bar.jsx';
import RecordingReview from './RecordingReview.jsx';
import { clock, totalScore } from '../lib/format.js';
function RecordingDetails({ record, close, remove, edit }) {
  return (
    <AppModal
      label="Recording details"
      onClose={close}
      className="recording-details-modal max-w-3xl p-0"
    >
      <div className="recording-details-header p-4 border-b border-base-300 flex justify-between items-center">
        <h3 className="text-lg font-bold">{record.title}</h3>
        <button
          type="button"
          aria-label="Close recording details"
          className="btn btn-ghost btn-square btn-sm"
          onClick={close}
        >
          <X />
        </button>
      </div>
      <div className="recording-details-body p-4 space-y-4">
        <RecordingReview record={record} />
        <div className="flex justify-between gap-3 flex-wrap">
          <div>
            {record.topic ? (
              <p className="text-sm font-semibold">
                <span className="text-primary">Speaking topic:</span> {record.topic}
              </p>
            ) : (
              <p className="text-sm font-semibold">{record.prompt}</p>
            )}
            <p className="text-xs text-[#947b8a]">
              {new Date(record.createdAt).toLocaleDateString()} · {clock(record.duration)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-sm btn-outline" onClick={() => edit(record)}>
              <Pencil size={14} /> Edit details
            </button>
            <a
              className="btn btn-sm btn-outline rounded-lg"
              href={record.driveUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in Drive <ExternalLink size={14} />
            </a>
          </div>
        </div>
        {record.notes && (
          <section className="recording-detail-notes">
            <h4 className="text-sm font-semibold mb-2">My notes</h4>
            <p className="text-sm whitespace-pre-wrap break-words">{record.notes}</p>
          </section>
        )}
        {record.metrics && (
          <div className="grid grid-cols-3 gap-2">
            {[
              ['Words', record.metrics.wordCount],
              ['Words/min', record.metrics.wordsPerMinute],
              ['Fillers', record.metrics.fillerCount],
            ].map(([k, v]) => (
              <div className="bg-pink-50 p-3 rounded-xl" key={k}>
                <b className="text-xl">{v}</b>
                <p className="text-xs text-[#957b8a]">{k}</p>
              </div>
            ))}
          </div>
        )}
        {record.analysis ? (
          <>
            <div className="bg-[#fff6fa] rounded-xl p-5">
              <div className="flex justify-between items-center">
                <h4 className="font-extrabold">Your AI feedback</h4>
                <span className="badge badge-primary badge-outline">
                  {totalScore(record.analysis)}/100
                </span>
              </div>
              <p className="text-sm my-4 leading-relaxed">{record.analysis.summary}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {Object.entries(record.analysis.scores || {}).map(([k, v]) => (
                  <Bar name={k} value={v} key={k} />
                ))}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-emerald-50 p-4">
                <h4 className="font-bold text-success mb-2">Strengths</h4>
                {record.analysis.strengths?.map((s, i) => (
                  <p key={i} className="text-sm mb-2">
                    ✓ {s}
                  </p>
                ))}
              </div>
              <div className="rounded-xl bg-pink-50 p-4">
                <h4 className="font-bold text-primary mb-2">Improvements</h4>
                {record.analysis.improvements?.map((s, i) => (
                  <p key={i} className="text-sm mb-2">
                    → {s}
                  </p>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-pink-100 p-4">
              <b className="text-primary text-sm">Your next exercise</b>
              <p className="text-sm mt-1">{record.analysis.nextExercise}</p>
            </div>
            {record.analysis.corrections?.map((x, i) => (
              <div key={i} className="border border-pink-100 rounded-xl p-3 text-sm">
                <p className="text-error">{x.original}</p>
                <p className="text-success">{x.better}</p>
                <p className="text-xs text-[#917986]">{x.why}</p>
              </div>
            ))}
          </>
        ) : (
          <div className="recording-analysis-notice text-sm">
            {record.analysisError || 'AI analysis is not available.'}
          </div>
        )}
        <p className="text-[11px] text-[#987d8a]">
          AI scores are subjective transcript-based feedback, not a standardised measure of
          real-world confidence.
        </p>
        <div className="text-right">
          <button
            className="btn btn-sm btn-outline btn-error rounded-lg"
            onClick={() => remove(record)}
          >
            <Trash2 size={15} /> Delete recording
          </button>
        </div>
      </div>
    </AppModal>
  );
}

export default RecordingDetails;
