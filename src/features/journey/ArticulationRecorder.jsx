import React,{useEffect,useRef,useState} from 'react';
import {Mic,Square,RotateCcw,Check} from 'lucide-react';
import useVoiceRecorder from '../../hooks/useVoiceRecorder.js';
import {LiveVoiceWave} from '../../components/voice/VoiceCapsuleVisual.jsx';
import {clock} from '../../lib/format.js';
import {measureAudioBlob} from '../../lib/audioAnalysis.js';
import {uploadRecordingDirect} from '../../lib/directUpload.js';
import {uploadViaServer} from '../../lib/uploadProgress.js';
import UploadProgress from '../../components/ui/UploadProgress.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import ConsentField from '../../components/ui/ConsentField.jsx';
import {ListenButton} from './JourneyControls.jsx';
import {articulationPlan,articulationPosition,articulationPrompt,transcriptRepetitions} from '../../config/articulationPractice.js';

function ArticulationFeedback({record,plan,onReview}){
 const matches=transcriptRepetitions(plan.lines,record.transcript),m=record.metrics||{},a=record.audioAnalysis||{};
 return <div className="articulation-feedback"><h3>Recording feedback</h3>
 <div className="journey-summary">{[['Recorded time',clock(Number(record.duration)||0)],['Words recognized',m.wordCount??'—'],['Estimated speech time',Number.isFinite(a.estimatedSpeechSeconds)?clock(Math.round(a.estimatedSpeechSeconds)):'—']].map(([label,value])=><div key={label}><span className="journey-meta">{label}</span><strong>{value}</strong></div>)}</div>
 <p className="journey-meta">These are approximate transcript and audio measurements, not phoneme accuracy or accent scores. Deliberate repetition and pauses are expected.</p>
 <details className="daily-grammar-details" open><summary>Sentence repetition matches</summary>{matches.map(({line,count},i)=><div className="articulation-match" key={i}><span>{line}</span><strong>{count} recognized</strong></div>)}<p className="journey-meta">Exact transcript matches may undercount spoken repetitions; recognition can omit or change words. Zero matches does not mean incorrect pronunciation.</p></details>
 {record.analysis?<div className="journey-example"><strong>Transcript coaching</strong><p>{record.analysis.summary}</p>{(record.analysis.improvements||[]).map((tip,i)=><p key={i}>{tip}</p>)}{record.analysis.nextExercise&&<p>{record.analysis.nextExercise}</p>}</div>:<p>{record.analysisError||'Transcript saved; coaching feedback unavailable.'}</p>}
 <details className="daily-grammar-details"><summary>View transcript</summary><p>{record.transcript}</p></details>
 {onReview&&<button type="button" className="btn btn-outline btn-sm" onClick={()=>onReview(record)}>Open recording review</button>}
 </div>;
}
export default function ArticulationRecorder({day,save,saving,records=[],refreshRecords,onReview,onPendingChange}){
 const plan=articulationPlan(day.number,day.minutes.articulation),entry=day.progress.articulation;
 const rec=useVoiceRecorder({maxSeconds:plan.seconds});
 const [consent,setConsent]=useState(false),[uploading,setUploading]=useState(false),[status,setStatus]=useState(null),[error,setError]=useState(''),[uploaded,setUploaded]=useState(null),[notes,setNotes]=useState(entry?.reflection||'');
 const lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const record=uploaded||records.find(r=>r.id===entry?.recordingId),live=rec.phase==='recording',busy=uploading||saving||rec.phase==='starting'||rec.phase==='processing';
 const pos=articulationPosition(plan,rec.elapsed);
 const unsaved=live||uploading||['starting','processing'].includes(rec.phase)||(rec.phase==='review'&&(!uploaded||entry?.recordingId!==uploaded.id));
 useEffect(()=>{onPendingChange?.(unsaved);return()=>onPendingChange?.(false);},[unsaved,onPendingChange]);
 const canSubmit=rec.phase==='review'&&rec.elapsed>=30&&consent&&!busy;
 async function submit(){
  if(!canSubmit||lock.current)return;lock.current=true;setUploading(true);setError('');setStatus({stage:'preparing'});
  try{
   let result=uploaded;
   if(!result){
    const audioAnalysis=await measureAudioBlob(rec.audioBlob);
    const title='Day '+day.number+' · '+plan.sound.name+' articulation',prompt=articulationPrompt(day.number,day.minutes.articulation),duration=rec.elapsed;
    if(import.meta.env.PROD)result=await uploadRecordingDirect({blob:rec.audioBlob,kind:'audio',title,mode:'reading',prompt,duration,aiConsent:true,audioAnalysis,onStatus:s=>{if(alive.current)setStatus(s);}});
    else{const form=new FormData();form.append('voice',rec.audioBlob,rec.audioBlob.type.includes('mp4')?'voice.m4a':'voice.webm');for(const [k,v] of Object.entries({title,mode:'reading',prompt,duration,aiConsent:true}))form.append(k,String(v));if(audioAnalysis)form.append('audioAnalysis',JSON.stringify(audioAnalysis));result=await uploadViaServer(form,{onStatus:s=>{if(alive.current)setStatus(s);}});}
    if(!result?.id||!result.transcript)throw Error('Recording did not return a saved transcript. Retry submission.');
    if(!alive.current)return;setUploaded(result);
   }
   if(alive.current){if(await save({recordingId:result.id,minutes:day.minutes.articulation,reflection:notes})===false)throw Error('Recording saved, but linking failed. Retry to link it.');refreshRecords?.();}
  }catch(e){if(alive.current){setError(e.message||'Unable to submit recording.');setStatus(null);}}finally{lock.current=false;if(alive.current)setUploading(false);}
 }
 function start(){window.speechSynthesis?.cancel();setError('');setUploaded(null);setStatus(null);setConsent(false);rec.start();}
 function reset(){rec.reset();setUploaded(null);setConsent(false);setStatus(null);setError('');}
 // Warn on browser unload while local audio would be lost.
 useEffect(()=>{if(!live&&!(rec.phase==='review'&&!uploaded)&&!uploading)return;const warn=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[live,rec.phase,uploaded,uploading]);
 return <section className="articulation-session" aria-label="Guided articulation recording">
 <div className="articulation-session-header"><div><h3>Guided speaking repetitions</h3><p>{plan.lines.length} short phrases · 5 repetitions per set · {day.minutes.articulation} minutes</p></div><span className="journey-meta">{live?'Recording live':rec.phase==='review'?'Review your take':rec.phase==='starting'?'Opening microphone…':rec.phase==='processing'?'Preparing audio…':'Ready to practise'}</span></div>
 <p>Listen to the examples before starting. Repeat the highlighted short phrase once per 3-second cue, at a comfortable pace. The timer advances automatically; rest between attempts. Stay on this activity until you have submitted or downloaded your take. Stop if you feel strain.</p>
 <div className="articulation-live"><div className="articulation-clock"><strong aria-label="Time remaining">{clock(Math.max(0,plan.seconds-rec.elapsed))}</strong><span className="journey-meta">{live?'● Recording · '+clock(rec.elapsed):'Practice countdown'}</span></div><div className="journey-actions"><AsyncButton icon={Mic} className="btn btn-primary btn-sm" pending={rec.phase==='starting'} disabled={rec.phase!=='idle'||busy} onClick={start}>Start practice & record</AsyncButton><button type="button" className="btn btn-outline btn-sm" disabled={!live||uploading} onClick={rec.stop}><Square size={14}/> Stop</button></div></div>
 <progress className="journey-progress" max={plan.seconds} value={rec.elapsed} aria-label="Recording progress"/>
 {live&&<div className="articulation-wave" aria-label="Live microphone activity"><LiveVoiceWave stream={rec.stream} active={live}/></div>}
 {live&&<div className="articulation-current journey-example" key={pos.line+'-'+pos.repeat}><span className="journey-kicker" aria-live="polite">Phrase {pos.line+1} of {plan.lines.length} · Repeat {pos.repeat} / 5</span><h2>{plan.lines[pos.line]}</h2><p>{pos.remaining}s until next cue · {pos.repeat===1?'Slow and clear':pos.repeat===5?'Natural, comfortable delivery':'Repeat comfortably'}</p><div className="articulation-reps">{Array.from({length:5},(_,i)=><span key={i} className={i+1===pos.repeat?'active':i+1<pos.repeat?'past':''}>{i+1}</span>)}</div></div>}
 {!live&&<details className="daily-grammar-details" open={rec.phase==='idle'||undefined}><summary>Practice sentences · repeat each five times</summary>{plan.lines.map((line,i)=><div className="articulation-match" key={i}><span>{i+1}. {line}</span><ListenButton compact text={line}/></div>)}</details>}
 {rec.error&&<p role="alert">{rec.error}</p>}{error&&<p role="alert">{error}</p>}
 {rec.phase==='review'&&<div className="articulation-preview"><h3>Review and submit</h3><audio controls preload="metadata" src={rec.previewUrl} aria-label="Recorded articulation audio"/><p className="journey-meta">{clock(rec.elapsed)} recorded. {rec.elapsed<30?'Record at least 30 seconds to submit.':rec.elapsed<plan.seconds-2?'Shorter take: the full practice remains recommended.':'Timed session finished.'}</p><label className="journey-field">Optional note<textarea rows={2} maxLength={600} value={notes} onChange={e=>setNotes(e.target.value)}/></label><ConsentField className="articulation-consent" checked={consent} onChange={setConsent} disabled={busy} title="Allow transcription and feedback" description="Save audio to your Google Drive and send audio for required transcription, then transcript for AI feedback."/><div className="journey-actions"><AsyncButton className="btn btn-primary btn-sm" pending={uploading||saving} disabled={!canSubmit||entry?.recordingId===uploaded?.id&&!!uploaded} onClick={submit}>{uploaded?'Link saved practice':'Submit & analyse audio'}</AsyncButton><button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={reset}><RotateCcw size={14}/> {uploaded?'New take':'Retake'}</button><a className="btn btn-outline btn-sm" download="articulation-practice" href={rec.previewUrl}>Save local copy</a></div><UploadProgress state={status}/></div>}
 {record&&!live&&rec.phase!=='starting'&&rec.phase!=='processing'&&<ArticulationFeedback record={record} plan={record.prompt?.includes('3-second')?plan:{...plan,lines:record.prompt?.split('comfortable pace. ')[1]?.split(' | ')||plan.lines}} onReview={onReview}/>}
 {entry?.recordingId&&!record&&<button className="btn btn-outline btn-sm" onClick={refreshRecords}><Check size={14}/> Load saved audio feedback</button>}
 {!entry?.done&&rec.phase==='idle'&&<details className="daily-grammar-details"><summary>Practise without recording</summary><p>Microphone unavailable? You can still practise aloud and save a self-reported completion without audio analysis.</p><label className="journey-field">What did you practise?<textarea value={notes} maxLength={600} onChange={e=>setNotes(e.target.value)}/></label><AsyncButton className="btn btn-outline btn-sm" pending={saving} disabled={notes.trim().length<3} onClick={()=>save({minutes:day.minutes.articulation,reflection:notes})}>Save self-reported practice</AsyncButton></details>}
 </section>;
}
