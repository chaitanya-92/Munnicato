import React, { useEffect, useRef } from 'react';
import { X, ExternalLink, Trash2 } from 'lucide-react';
import Bar from './Bar.jsx';
import { clock, totalScore } from '../lib/format.js';
function RecordingDetails({ record, close, remove }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" onClose={close}>
      <div className="modal-box max-w-3xl max-h-[90vh] overflow-y-auto p-0">
        <div className="p-5 border-b border-pink-100 flex justify-between items-center">
          <h3 className="text-lg font-bold">{record.title}</h3>
          <button className="btn btn-ghost btn-square btn-sm" onClick={close}>
            <X />
          </button>
        </div>
        <div className="p-5 space-y-5">
          {record.kind === 'audio' || record.mime?.startsWith('audio/') ? (
            <div className="p-6 bg-base-200 rounded-xl">
              <p className="text-xs font-medium text-base-content/70 mb-3">Voice recording</p>
              <audio
                src={'/api/recordings/' + record.id + '/media'}
                controls
                preload="metadata"
                className="w-full"
              />
            </div>
          ) : (
            <video
              src={'/api/recordings/' + record.id + '/media'}
              controls
              playsInline
              className="w-full aspect-video rounded-xl bg-[#30202d]"
            />
          )}
          <div className="flex justify-between gap-3 flex-wrap">
            <div>
              <p className="text-sm font-semibold">{record.prompt}</p>
              <p className="text-xs text-[#947b8a]">
                {new Date(record.createdAt).toLocaleDateString()} · {clock(record.duration)}
              </p>
            </div>
            <a
              className="btn btn-sm btn-outline rounded-lg"
              href={record.driveUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in Drive <ExternalLink size={14} />
            </a>
          </div>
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
            <div className="alert bg-pink-50 border-pink-100 text-sm">
              {record.analysisError || 'AI analysis is not available.'}
            </div>
          )}
          {record.transcript && (
            <details className="bg-pink-50 rounded-xl p-4">
              <summary className="font-semibold cursor-pointer">View transcript</summary>
              <p className="text-sm whitespace-pre-wrap mt-3">{record.transcript}</p>
            </details>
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
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={close}>Close</button>
      </form>
    </dialog>
  );
}

export default RecordingDetails;
