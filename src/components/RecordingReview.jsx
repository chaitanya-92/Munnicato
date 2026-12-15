import React, { useRef, useState } from 'react';
import { Video, Headphones, EyeOff, FileText, MessageSquareWarning, Sparkles } from 'lucide-react';
import { clock } from '../lib/format.js';
import { getPlaybackPosition } from '../lib/mediaWorkspace.js';
import {repeatedOpenings} from '../config/conversationToolkit.js';
import EvidenceList from './EvidenceList.jsx';
import RecordingMedia from './RecordingMedia.jsx';
import { AnimatedTabs } from './motion/PremiumMotion.jsx';

const MODES = [
  { id: 'transcript', label: 'Transcript', icon: FileText },
  { id: 'original', label: 'Original', icon: Video },
  { id: 'listen', label: 'Listen only', icon: Headphones },
  { id: 'muted', label: 'Watch muted', icon: EyeOff },
];

const isAudio = (record) => record.kind === 'audio' || record.mime?.startsWith('audio/');

function HighlightFillers({ text }) {
  const pieces = String(text || '').split(/(\b(?:um+|uh+|erm|you know|i mean)\b)/gi);
  return pieces.map((piece, index) =>
    /^(?:um+|uh+|erm|you know|i mean)$/i.test(piece) ? (
      <mark key={index} className="transcript-filler-mark">
        {piece}
      </mark>
    ) : (
      <React.Fragment key={index}>{piece}</React.Fragment>
    ),
  );
}

function Transcript({ record, onSeek }) {
  const segments = Array.isArray(record.transcriptSegments) ? record.transcriptSegments : [];
  const text = record.transcript || segments.map(segment => segment.text).join(' ');
  const fillers = (text.match(/\b(?:um+|uh+|erm|you know|i mean)\b/gi) || []).reduce((counts, value) => {
    const key = value.toLowerCase().replace(/^um+$/, 'um').replace(/^uh+$/, 'uh');
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
  const openings=repeatedOpenings(text);
  const rankedFillers = Object.entries(fillers).sort((a,b) => b[1] - a[1]);
  return (
    <div className="rounded-lg border border-base-300 p-3 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-semibold text-sm">Transcript review</h4>
        <span className="badge badge-ghost badge-sm">
          {segments.length ? 'Timestamped segments' : text ? 'Text only' : 'Not generated'}
        </span>
      </div>
      {text && <section className="transcript-feedback-summary" aria-label="Speaking feedback summary">
        <div className="transcript-feedback-metrics">
          <div><span>Detected fillers</span><strong>{record.metrics?.fillerCount ?? Object.values(fillers).reduce((sum,n) => sum+n,0)}</strong></div>
          <div><span>Words per minute</span><strong>{record.metrics?.wordsPerMinute ?? '—'}</strong></div>
          <div><span>Fillers per 100 words</span><strong>{record.metrics?.fillerPer100Words ?? '—'}</strong></div>
        </div>
        <div className="transcript-filler-list"><MessageSquareWarning size={16}/><div><h5>Filler words &amp; phrases</h5>{rankedFillers.length ? <div className="transcript-filler-chips">{rankedFillers.map(([word,count]) => <span key={word}>{word} <strong>×{count}</strong></span>)}</div> : <p>No matching filler expressions detected in this transcript.</p>}<p>Replace hesitation sounds with a short, intentional pause. Highlighted phrases are candidates, not necessarily mistakes. Transcription can miss fillers.</p></div></div>
      </section>}
      {openings.length>0&&<section className="transcript-coaching" aria-label="Repeated sentence openings"><h4>Try varying repeated openings</h4>{openings.map(item=><div key={item.original}><p><strong>{item.original} · {item.count} sentence openings</strong></p><p>Try: {item.alternatives.join(' · ')}.</p><p className="text-xs">{item.note}</p></div>)}<p className="text-xs">Based on transcript punctuation. Repetition is not automatically a mistake.</p></section>}
      {segments.length ? (
        <div className="space-y-1.5 max-h-72 overflow-y-auto ui-cascade">
          {segments.map((segment, index) => (
            <button
              type="button"
              key={segment.id ?? index}
              onClick={() => onSeek?.(segment.start)}
              disabled={!onSeek}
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
            {record.analysisError || 'This session has no saved transcript. Use Generate transcript & feedback to recover it without recording again.'}
          </p>
        </div>
      )}
      {Array.isArray(record.findings) && record.findings.length > 0 && (
        <EvidenceList findings={record.findings} onSeek={onSeek} />
      )}
      {record.analysis && <section className="transcript-coaching" aria-label="Transcript coaching suggestions"><h4><Sparkles size={16}/> Improve your delivery</h4><p>{record.analysis.summary}</p>{record.analysis.improvements?.length > 0 && <ul>{record.analysis.improvements.map((tip,index)=><li key={index}>{tip}</li>)}</ul>}{record.analysis.corrections?.length > 0 && <div className="transcript-corrections">{record.analysis.corrections.map((item,index)=><article key={index}><p><strong>Original:</strong> {item.original}</p><p><strong>Try:</strong> {item.better}</p><p>{item.why}</p></article>)}</div>}{record.analysis.nextExercise && <p><strong>Next exercise:</strong> {record.analysis.nextExercise}</p>}</section>}
      {segments.length === 0 && record.transcript && (
        <p className="text-xs text-base-content/50">
          This recording has no stored timestamps, so seeking by sentence is unavailable.
        </p>
      )}
    </div>
  );
}

export default function RecordingReview({ record }) {
  const [mode, setMode] = useState(()=>['listen','muted','transcript','original'].includes(record.reviewMode)?record.reviewMode:record.manualReview?'original':'transcript');
  const [seekTo, setSeekTo] = useState(null);
  const [seekRequest, setSeekRequest] = useState(0);
  const mediaRef = useRef(null);
  const audioOnly = isAudio(record);
  const textOnly=record.guidedReview===true&&mode==='transcript';

  function seek(seconds) {
    if (!Number.isFinite(Number(seconds))) return;
    setSeekTo(Math.max(0, Number(seconds)));
    setSeekRequest(value => value + 1);
  }

  return (
    <section aria-label="Recording review" className="space-y-3">
      <AnimatedTabs
        namespace="review-mode"
        ariaLabel="Recording review modes"
        className="review-mode-segments"
        items={MODES.filter(item=>!record.manualReview||item.id!=='transcript').filter((item) => !audioOnly || item.id !== 'muted').map((item) => ({
          ...item,
          value: item.id,
        }))}
        value={mode}
        onChange={setMode}
      />
      {textOnly?<p className="text-xs text-base-content/60">Verbal review: read the transcript independently of playback. Switch to Original to verify a timestamp.</p>:<RecordingMedia
        record={record}
        audioOnly={audioOnly}
        muted={mode === 'muted'}
        presentation={mode === 'listen' ? 'listen' : 'original'}
        autoLoad
        seekSeconds={seekTo}
        seekRequest={seekRequest}
        initialTime={record.reviewInitialTime ?? (audioOnly ? getPlaybackPosition(record.id) : 0)}
        onMediaElement={(element) => {
          mediaRef.current = element;
        }}
      />}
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
          <Transcript record={record} onSeek={textOnly?undefined:seek} />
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
