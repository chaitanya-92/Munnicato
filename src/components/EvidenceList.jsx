import React from 'react';
import { Clock3, MessageSquareWarning } from 'lucide-react';
import { clock } from '../lib/format.js';

/** Findings use only stored source evidence; never invent timestamps. */
export default function EvidenceList({ findings = [], onSeek }) {
  if (!Array.isArray(findings) || !findings.length) return null;

  return (
    <div className="rounded-lg border border-base-300 p-3 space-y-2">
      <h4 className="font-semibold text-sm flex gap-2 items-center">
        <MessageSquareWarning size={16} className="text-primary" />
        Transcript-supported observations
      </h4>
      {findings.slice(0, 25).map((finding, index) => (
        <article key={finding.id || index} className="rounded-lg bg-base-200 p-3 space-y-1.5">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <p className="font-semibold text-xs">{finding.skill || 'Communication'}</p>
            {Number.isFinite(finding.timestamp) && (
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => onSeek?.(finding.timestamp)}
                aria-label={'Play evidence from ' + clock(Math.floor(finding.timestamp))}
              >
                <Clock3 size={13} /> {clock(Math.floor(finding.timestamp))}
              </button>
            )}
          </div>
          <p className="text-xs">{finding.description}</p>
          {finding.evidence && (
            <p className="text-xs italic text-base-content/65">“{finding.evidence}”</p>
          )}
          {finding.recommendation && (
            <p className="text-xs text-primary">{finding.recommendation}</p>
          )}
          <p className="text-[10px] text-base-content/45">
            Source:{' '}
            {finding.availability === 'estimated-transcription'
              ? 'timestamped transcription estimate'
              : 'stored report'}
          </p>
        </article>
      ))}
    </div>
  );
}
