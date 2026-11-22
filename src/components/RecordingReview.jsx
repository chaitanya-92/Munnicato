import React, { useRef, useState } from 'react';
import { Video, Headphones, EyeOff, FileText } from 'lucide-react';
import { clock } from '../lib/format.js';
import EvidenceList from './EvidenceList.jsx';

const MODES = [
  { id: 'original', label: 'Original', icon: Video },
  { id: 'listen', label: 'Listen only', icon: Headphones },
  { id: 'muted', label: 'Watch muted', icon: EyeOff },
  { id: 'transcript', label: 'Transcript', icon: FileText },
];

const isAudio = (record) => record.kind === 'audio' || record.mime?.startsWith('audio/');

function HighlightFillers({ text }) {
  const pieces = String(text || '').split(/(\b(?:um+|uh+|erm|you know|i mean)\b)/gi);
  return pieces.map((piece, index) =>
    /^(?:um+|uh+|erm|you know|i mean)$/i.test(piece) ? (
      <mark key={index} className="rounded-sm bg-primary/15 text-primary px-0.5">
        {piece}
      </mark>
    ) : (
      <React.Fragment key={index}>{piece}</React.Fragment>
    ),
  );
}

function Transcript({ record, onSeek }) {
  const segments = Array.isArray(record.transcriptSegments) ? record.transcriptSegments : [];
  return (
    <div className="rounded-lg border border-base-300 p-3 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-semibold text-sm">Transcript review</h4>
        <span className="badge badge-ghost badge-sm">
          {segments.length ? 'Timestamped segments' : 'Text only'}
        </span>
      </div>
      {segments.length ? (
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {segments.map((segment, index) => (
            <button
              type="button"
              key={segment.id ?? index}
              onClick={() => onSeek(segment.start)}
              className="flex gap-3 text-left p-2 rounded-lg hover:bg-base-200 w-full text-sm"
              title={'Play from ' + clock(Math.floor(segment.start))}
            >
              <span className="font-mono text-xs text-primary shrink-0 pt-0.5">
                {clock(Math.floor(segment.start))}
              </span>
              <span className="leading-6">
                <HighlightFillers text={segment.text} />
              </span>
            </button>
          ))}
        </div>
      ) : record.transcript ? (
        <p className="whitespace-pre-wrap text-sm leading-6">
          <HighlightFillers text={record.transcript} />
        </p>
      ) : (
        <p className="text-sm text-base-content/60">
          Transcript unavailable. Enable AI consent when saving a recording to request
          transcription.
        </p>
      )}
      <EvidenceList findings={record.findings} onSeek={onSeek} />
      {segments.length === 0 && record.transcript && (
        <p className="text-xs text-base-content/50">
          This recording has no stored timestamps, so seeking by sentence is unavailable.
        </p>
      )}
    </div>
  );
}

export default function RecordingReview({ record }) {
  const [mode, setMode] = useState('original');
  const [seekTo, setSeekTo] = useState(null);
  const mediaRef = useRef(null);
  const audioOnly = isAudio(record);
  const mediaUrl = '/api/recordings/' + record.id + '/media';

  function seek(seconds) {
    if (!Number.isFinite(Number(seconds))) return;
    setSeekTo(Number(seconds));
    if (mediaRef.current) {
      mediaRef.current.currentTime = Number(seconds);
      mediaRef.current.play().catch(() => {});
    } else {
      setMode('listen');
    }
  }

  return (
    <section aria-label="Recording review" className="space-y-3">
      <div
        role="tablist"
        aria-label="Recording review modes"
        className="tabs tabs-box bg-base-200 flex-wrap h-auto p-1 gap-1"
      >
        {MODES.filter(
          (item) =>
            !audioOnly ||
            item.id === 'original' ||
            item.id === 'listen' ||
            item.id === 'transcript',
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={'tab gap-1.5 text-xs ' + (mode === id ? 'tab-active' : '')}
            onClick={() => {
              setMode(id);
              setSeekTo(null);
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>
      {mode === 'original' &&
        (audioOnly ? (
          <div className="bg-base-200 rounded-lg p-4">
            <audio controls src={mediaUrl} className="w-full" preload="metadata" />
          </div>
        ) : (
          <video
            controls
            playsInline
            src={mediaUrl}
            className="w-full aspect-video rounded-lg bg-[#29232b]"
            preload="metadata"
          />
        ))}
      {mode === 'listen' && (
        <div className="rounded-lg border border-base-300 bg-base-200 p-5 space-y-4">
          <div>
            <h4 className="text-sm font-semibold">Focus on your voice</h4>
            <p className="text-xs text-base-content/60 mt-1">
              Listen without moving video to notice pace, fillers and pauses.
            </p>
          </div>
          <audio
            controls
            src={mediaUrl}
            className="w-full"
            preload="metadata"
            ref={mediaRef}
            onLoadedMetadata={(event) => {
              if (seekTo != null) event.currentTarget.currentTime = seekTo;
            }}
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              ['Words/min', record.metrics?.wordsPerMinute],
              ['Transcript fillers', record.metrics?.fillerCount],
              ['Estimated pauses', record.audioAnalysis?.estimatedPauseCount],
              ['Approx. pause seconds', record.audioAnalysis?.estimatedPauseSeconds],
              ['Relative loudness variation', record.audioAnalysis?.relativeLoudnessVariation],
              ['Pitch variation', null],
            ].map(([label, value]) => (
              <div className="bg-base-100 rounded-lg p-3" key={label}>
                <strong>{value ?? 'Unavailable'}</strong>
                <p className="text-[11px] text-base-content/60">{label}</p>
              </div>
            ))}
          </div>
          {record.audioAnalysis?.pauses?.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium">Estimated silence intervals</p>
              <div className="flex flex-wrap gap-2">
                {record.audioAnalysis.pauses.slice(0, 12).map((pause, index) => (
                  <button
                    type="button"
                    key={index}
                    className="btn btn-outline btn-xs"
                    onClick={() => {
                      if (mediaRef.current) mediaRef.current.currentTime = pause.start;
                    }}
                  >
                    {clock(Math.floor(pause.start))} · {pause.duration}s
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="text-[11px] text-base-content/50">
            Speaking rate and fillers are transcript-derived. Silence and loudness measurements use
            a browser energy threshold, not a validated speech detector. Pitch remains unavailable.
          </p>
        </div>
      )}
      {mode === 'muted' && !audioOnly && (
        <div className="space-y-2">
          <video
            controls
            muted
            playsInline
            src={mediaUrl}
            className="w-full aspect-video rounded-lg bg-[#29232b]"
            preload="metadata"
          />
          <p className="text-xs text-base-content/60">
            Watch your visible posture, gestures and movement without sound. Automated visual
            observations are unavailable; the app does not infer confidence or eye contact.
          </p>
        </div>
      )}
      {mode === 'transcript' && (
        <>
          <Transcript record={record} onSeek={seek} />
          {seekTo != null && (
            <div className="text-xs text-base-content/60">
              Playback starts at {clock(Math.floor(seekTo))} in Listen only mode.
            </div>
          )}
        </>
      )}
    </section>
  );
}
