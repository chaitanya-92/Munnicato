import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Play } from 'lucide-react';
import { clock } from '../lib/format.js';

const FIELDS = [
  ['wordCount', 'Transcript words', 'words'],
  ['wordsPerMinute', 'Estimated speaking pace', 'wpm'],
  ['fillerCount', 'Filler expressions', 'fillers'],
  ['fillerPer100Words', 'Fillers per 100 words', 'per 100 words'],
];

export function comparisonRows(before, after) {
  return FIELDS.map(([key, label, unit]) => {
    const a = before?.metrics?.[key];
    const b = after?.metrics?.[key];
    if (
      typeof a !== 'number' ||
      typeof b !== 'number' ||
      !Number.isFinite(a) ||
      !Number.isFinite(b)
    ) {
      return { key, label, unit, before: null, after: null, delta: null };
    }
    return { key, label, unit, before: a, after: b, delta: Math.round((b - a) * 10) / 10 };
  });
}

function pauseOtherComparisonMedia(event) {
  const current = event.currentTarget;
  current.closest('section')?.querySelectorAll('audio,video').forEach(node => { if (node !== current) node.pause(); });
}
export default function RecordingComparison({ records = [] }) {
  const candidates = records.filter((record) => record.metrics);
  const [beforeId, setBeforeId] = useState('');
  const [afterId, setAfterId] = useState('');
  const before = candidates.find((record) => record.id === beforeId);
  const after = candidates.find((record) => record.id === afterId);
  const rows = useMemo(() => comparisonRows(before, after), [before, after]);
  const comparable = Boolean(before && after && before.id !== after.id);
  const sameMode = comparable && before.mode === after.mode;
  const media = (record) => '/api/recordings/' + record.id + '/media';

  return (
    <section
      className="card bg-base-100 border border-base-300 p-4 md:p-5 space-y-4"
      aria-label="Before and after comparison"
    >
      <div>
        <h2 className="text-sm font-semibold flex gap-2 items-center">
          <ArrowLeftRight size={16} /> Compare two recordings
        </h2>
        <p className="text-xs text-base-content/55 mt-1">
          Compare measured transcript statistics, not invented improvements.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {[
          ['Earlier recording', beforeId, setBeforeId],
          ['Later recording', afterId, setAfterId],
        ].map(([label, value, setter]) => (
          <label key={label} className="text-xs font-semibold">
            {label}
            <select
              className="select select-bordered w-full mt-1 text-sm"
              value={value}
              onChange={(event) => setter(event.target.value)}
            >
              <option value="">Select a recording</option>
              {candidates.map((record) => (
                <option key={record.id} value={record.id}>
                  {new Date(record.createdAt).toLocaleDateString()} — {record.title}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {comparable ? (
        <>
          {!sameMode && (
            <p className="alert text-xs bg-base-200 border border-base-300">
              These recordings use different practice modes. Differences may reflect task difficulty
              rather than communication progress.
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-2">
            {[before, after].map((record) => (
              <div key={record.id} className="rounded-lg border border-base-300 p-2">
                <p className="text-xs font-medium mb-2">
                  {record.title} · {clock(Math.floor(Number(record.duration)||0))}
                </p>
                {record.kind === 'audio' || record.mime?.startsWith('audio/') ? (
                  <audio controls className="w-full" src={media(record)} preload="none" onPlay={pauseOtherComparisonMedia} />
                ) : (
                  <video
                    controls
                    className="aspect-video w-full bg-neutral rounded-md"
                    src={media(record)}
                    preload="none"
                    onPlay={pauseOtherComparisonMedia}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Earlier</th>
                  <th>Later</th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.label}</td>
                    <td>{row.before ?? '—'}</td>
                    <td>{row.after ?? '—'}</td>
                    <td>
                      {row.delta === null
                        ? 'Unavailable'
                        : (row.delta > 0 ? '+' : '') + row.delta + ' ' + row.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-base-content/55">
            A change in word count or pace is not necessarily better. Fewer fillers per 100 words
            may be useful when tasks and transcription quality are comparable.
          </p>
        </>
      ) : (
        <p className="text-xs text-base-content/60">
          Select two different analysed recordings to see a comparison. Missing metrics stay
          unavailable.
        </p>
      )}
    </section>
  );
}
