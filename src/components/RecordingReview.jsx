import React, { useRef, useState } from 'react';
import { Video, Headphones, EyeOff, FileText } from 'lucide-react';
import { clock } from '../lib/format.js';
import { getPlaybackPosition } from '../lib/mediaWorkspace.js';
import EvidenceList from './EvidenceList.jsx';
import RecordingMedia from './RecordingMedia.jsx';
import { AnimatedTabs } from './motion/PremiumMotion.jsx';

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
        <div className="space-y-1.5 max-h-72 overflow-y-auto ui-cascade">
          {segments.map((segment, index) => (
            <button
              type="button"
              key={segment.id ?? index}
              onClick={() => onSeek(segment.start)}
              className="flex gap-3 text-left p-2 rounded-lg hover:bg-base-200 w-full text-sm"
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
        <div className="recording-review-empty" role="status">
          <FileText size={24} className="text-primary" />
          <strong>No transcript available</strong>
          <p>
            Transcription was not saved for this session. For future voice recordings, enable AI
            analysis consent before saving, when the service is configured.
          </p>
        </div>
      )}
      {Array.isArray(record.findings) && record.findings.length > 0 && (
        <EvidenceList findings={record.findings} onSeek={onSeek} />
      )}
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

  function seek(seconds) {
    if (!Number.isFinite(Number(seconds))) return;
    setSeekTo(Number(seconds));
    if (audioOnly) {
      setMode('listen');
      if (mediaRef.current?.readyState >= 1) {
        mediaRef.current.currentTime = Number(seconds);
        mediaRef.current.play().catch(() => {});
      }
      return;
    }
    if (mediaRef.current) {
      if (mediaRef.current.readyState >= 1) {
        mediaRef.current.currentTime = Number(seconds);
        mediaRef.current.play().catch(() => {});
      }
    }
  }

  return (
    <section aria-label="Recording review" className="space-y-3">
      <AnimatedTabs
        namespace="review-mode"
        ariaLabel="Recording review modes"
        className="review-mode-segments"
        items={MODES.filter((item) => !audioOnly || item.id !== 'muted').map((item) => ({
          ...item,
          value: item.id,
        }))}
        value={mode}
        onChange={setMode}
      />
      <RecordingMedia
        record={record}
        audioOnly={audioOnly}
        muted={mode === 'muted'}
        presentation={mode === 'listen' ? 'listen' : 'original'}
        autoLoad
        seekSeconds={audioOnly ? seekTo : null}
        initialTime={record.reviewInitialTime ?? (audioOnly ? getPlaybackPosition(record.id) : 0)}
        onMediaElement={(element) => {
          mediaRef.current = element;
        }}
      />
      {mode === 'listen' && (
        <div className="rounded-lg border border-base-300 bg-base-200 p-4 space-y-4">
          <div>
            <h4 className="text-sm font-semibold">Focus on your voice</h4>
            <p className="text-xs text-base-content/60">Listen for pace, fillers and pauses.</p>
          </div>
          {[
            ['Words/min', record.metrics?.wordsPerMinute],
            ['Transcript fillers', record.metrics?.fillerCount],
            ['Estimated pauses', record.audioAnalysis?.estimatedPauseCount],
            ['Approx. pause seconds', record.audioAnalysis?.estimatedPauseSeconds],
            ['Relative loudness variation', record.audioAnalysis?.relativeLoudnessVariation],
          ].some(([, value]) => value != null) ? (
            <div className="recording-details-metrics ui-cascade">
              {[
                ['Words/min', record.metrics?.wordsPerMinute],
                ['Transcript fillers', record.metrics?.fillerCount],
                ['Estimated pauses', record.audioAnalysis?.estimatedPauseCount],
                ['Approx. pause seconds', record.audioAnalysis?.estimatedPauseSeconds],
                ['Relative loudness variation', record.audioAnalysis?.relativeLoudnessVariation],
              ]
                .filter(([, value]) => value != null)
                .map(([label, value]) => (
                  <div className="recording-details-metric" key={label}>
                    <strong>{value}</strong>
                    <span>{label}</span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-xs text-base-content/60">
              No automatic speaking metrics were saved for this recording. You can still listen and
              review it yourself.
            </p>
          )}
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
                      seek(pause.start);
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
            a browser energy threshold, not a validated speech detector. No pitch estimate is shown.
          </p>
        </div>
      )}
      {mode === 'muted' && !audioOnly && (
        <p className="text-xs text-base-content/60">
          Watch posture and gestures without sound. Automated visual observations are unavailable.
        </p>
      )}
      {mode === 'transcript' && (
        <>
          <Transcript record={record} onSeek={seek} />
          {seekTo != null && (
            <div className="text-xs text-base-content/60">
              Selected timestamp: {clock(Math.floor(seekTo))}.
            </div>
          )}
        </>
      )}
    </section>
  );
}
