import { PanelRow } from './ui/Panel.jsx';
import React,{useState,useRef} from 'react';
import ConsentField from './ui/ConsentField.jsx';
import {recoverTranscript} from '../lib/recoverTranscript.js';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Mic2,
  Pencil,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import AppModal from './AppModal.jsx';
import Bar from './Bar.jsx';
import RecordingReview from './RecordingReview.jsx';
import { clock, totalScore } from '../lib/format.js';

const isAudioRecord = (record) => record.kind === 'audio' || record.mime?.startsWith('audio/');

function FeedbackGroup({ title, entries, positive = false }) {
  if (!Array.isArray(entries) || !entries.length) return null;
  return (
    <section className="recording-feedback-list">
      <h4 className={positive ? 'text-success' : 'text-primary'}>{title}</h4>
      <div className="space-y-2">
        {entries.map((entry, index) => (
          <p key={index} className="flex items-start gap-2">
            {positive ? (
              <CheckCircle2 size={14} className="text-success shrink-0 mt-0.5" />
            ) : (
              <Sparkles size={14} className="text-primary shrink-0 mt-0.5" />
            )}
            <span>{entry}</span>
          </p>
        ))}
      </div>
    </section>
  );
}

export default function RecordingDetails({ record, close, remove, edit, onUpdate }) {
  const [consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[stage,setStage]=useState(''),[error,setError]=useState('');
  const lock=useRef(false);
  const needsTranscript=!record.transcript?.trim();
  async function recover(){
    if(lock.current||!consent)return;
    lock.current=true;setBusy(true);setError('');
    try{await recoverTranscript(record,setStage,onUpdate);}
    catch(cause){setError(cause.message||'Could not complete transcript recovery. Try again.');}
    finally{lock.current=false;setBusy(false);setStage('');}
  }
  const audio = isAudioRecord(record);
  const score = totalScore(record.analysis);
  const metrics = record.metrics;
  const analysis = record.analysis;

  return (
    <AppModal
      label="Recording details"
      onClose={close}
      locked={busy}
      className="recording-details-modal review-theater p-0"
      layoutId={'recording-review-' + record.id}
    >
      <PanelRow as="header" part="header" className="recording-details-header">
        <div className="recording-details-title">
          <span className="settings-section-icon" aria-hidden="true">
            {audio ? <Mic2 size={18} /> : <Video size={18} />}
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-bold break-words">{record.title}</h3>
            <p className="recording-details-subtitle">
              {audio ? 'Voice recording' : 'Video recording'} ·{' '}
              {new Date(record.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close recording details"
          className="btn btn-ghost btn-square btn-sm shrink-0"
          onClick={close}
          disabled={busy}
        >
          <X size={19} />
        </button>
      </PanelRow>

      <div className="recording-details-body review-theater-body">
        <div className="review-theater-player">
          {(!record.analysis||needsTranscript)&&<section className="rounded-lg border border-base-300 bg-base-100 p-3 space-y-3" aria-label="Transcript recovery"><h4 className="font-semibold text-sm">{needsTranscript?'Recover missing transcript':'Generate communication feedback'}</h4><p className="text-xs">{needsTranscript?'Recover this saved recording without recording it again. Video audio is extracted on your device at playback speed before sending it to the configured speech provider. Keep this window open.':'Use the existing stored transcript without uploading audio again.'}</p><ConsentField className="flex items-start gap-2 text-xs" checked={consent} onChange={setConsent} disabled={busy} title="I agree to AI processing" description={needsTranscript?'Audio and transcript text are processed by Groq (or OpenAI if configured).':'Only the stored transcript is sent to the configured AI provider.'}/><button className="btn btn-primary btn-sm w-full" disabled={!consent||busy} onClick={recover}>{busy?'Working…':needsTranscript?'Generate transcript & feedback':'Retry analysis'}</button>{busy&&<div role="status" className="space-y-2"><progress className="progress progress-primary w-full"/><p className="text-xs">{stage}</p></div>}{error&&<p role="alert" className="text-error text-xs">{error}</p>}</section>}
          <RecordingReview record={record} />
        </div>
        <aside
          className="review-theater-inspector space-y-4"
          aria-label="Practice details and feedback"
        >
          <section className="recording-details-section recording-details-info">
            <div className="min-w-0 flex-1">
              <h4>{record.topic ? 'Speaking topic' : 'Practice details'}</h4>
              <p className="mt-1 break-words">
                {record.topic || record.prompt || 'Free speaking practice'}
              </p>
              <p className="mt-2">
                Duration: {clock(Math.floor(Number(record.duration) || 0))} · Stored privately in
                Google Drive
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => edit(record)}>
                <Pencil size={14} /> Edit details
              </button>
              {record.driveUrl && (
                <a
                  className="btn btn-outline btn-sm"
                  href={record.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Drive <ExternalLink size={14} />
                </a>
              )}
            </div>
          </section>

          {record.notes && (
            <section className="recording-details-section">
              <h4 className="text-sm font-semibold mb-2">Personal notes</h4>
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-base-content/75">
                {record.notes}
              </p>
            </section>
          )}

          {metrics && (
            <section className="space-y-2">
              <h4 className="text-sm font-semibold">Speaking statistics</h4>
              <div className="recording-details-metrics">
                {[
                  ['Words', metrics.wordCount],
                  ['Words/min', metrics.wordsPerMinute],
                  ['Fillers', metrics.fillerCount],
                ].map(([label, value]) => (
                  <div className="recording-details-metric" key={label}>
                    <strong>{value ?? '—'}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {analysis ? (
            <section className="space-y-3" aria-label="AI speaking feedback">
              <div className="recording-details-feedback space-y-3">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="flex gap-2 items-center">
                    <Sparkles size={16} className="text-primary" /> AI speaking feedback
                  </h4>
                  {score != null && (
                    <span className="badge badge-primary badge-outline">{score}/100</span>
                  )}
                </div>
                <p className="text-sm">
                  {analysis.summary || 'Review the feedback categories below.'}
                </p>
                {Object.keys(analysis.scores || {}).length > 0 && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {Object.entries(analysis.scores).map(([name, value]) => (
                      <Bar name={name} value={value} key={name} />
                    ))}
                  </div>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <FeedbackGroup title="What went well" entries={analysis.strengths} positive />
                <FeedbackGroup title="What to improve" entries={analysis.improvements} />
              </div>
              {analysis.nextExercise && (
                <section className="recording-details-section">
                  <h4 className="text-sm font-semibold text-primary">Suggested next exercise</h4>
                  <p className="text-sm leading-relaxed mt-2 text-base-content/75">
                    {analysis.nextExercise}
                  </p>
                </section>
              )}
              {Array.isArray(analysis.corrections) && analysis.corrections.length > 0 && (
                <section className="recording-details-section space-y-3">
                  <h4 className="text-sm font-semibold">Suggested wording improvements</h4>
                  {analysis.corrections.map((correction, index) => (
                    <div className="recording-feedback-list space-y-1" key={index}>
                      <p className="text-xs text-error">Original: {correction.original}</p>
                      <p className="text-xs text-success">Try: {correction.better}</p>
                      {correction.why && (
                        <p className="text-xs text-base-content/60">{correction.why}</p>
                      )}
                    </div>
                  ))}
                </section>
              )}
            </section>
          ) : (
            <section
              className="recording-details-notice"
              role="status"
              aria-label="Analysis status"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-primary" />
              <div>
                <strong className="block text-sm font-semibold mb-1">
                  AI feedback unavailable
                </strong>
                <p>
                  {record.analysisError ||
                    'No AI transcript-based evaluation was saved for this recording.'}
                </p>
                <p className="text-xs text-base-content/60 mt-1">
                  You can still listen, watch and manage this session. No score is shown without an
                  analysis.
                </p>
              </div>
            </section>
          )}
          <p className="text-xs text-base-content/55">
            AI feedback, when available, is based on the recorded transcript and is not a validated
            measure of real-world speaking confidence.
          </p>
          <footer className="recording-details-footer">
            <span className="text-xs text-base-content/55 inline-flex gap-1.5 items-center">
              <FileText size={14} /> Session details
            </span>
            <button
              type="button"
              className="btn btn-outline btn-error btn-sm"
              disabled={busy}
              onClick={() => remove(record)}
            >
              <Trash2 size={15} /> Delete recording
            </button>
          </footer>
        </aside>
      </div>
    </AppModal>
  );
}
