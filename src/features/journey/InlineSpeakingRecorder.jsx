import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {Mic,Video,Square} from 'lucide-react';
import useVoiceRecorder from '../../hooks/useVoiceRecorder.js';
import useVideoStudio from '../../hooks/useVideoStudio.js';
import {LiveVoiceWave} from '../../components/voice/VoiceCapsuleVisual.jsx';
import {clock} from '../../lib/format.js';
import {measureAudioBlob} from '../../lib/audioAnalysis.js';
import {uploadRecordingDirect} from '../../lib/directUpload.js';
import {uploadViaServer} from '../../lib/uploadProgress.js';
import ConsentField from '../../components/ui/ConsentField.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import UploadProgress from '../../components/ui/UploadProgress.jsx';
import '../../styles/english-academy.css';

function AudioCapture(props){
 const rec=useVoiceRecorder({maxSeconds:props.limit});
 return <Capture {...props} phase={rec.phase} elapsed={rec.elapsed} blob={rec.audioBlob} audio={rec.audioBlob} preview={rec.previewUrl} stream={rec.stream} start={rec.start} stop={rec.stop} reset={rec.reset} captureError={rec.error}/>;
}
function VideoCapture(props){
 const [error,setError]=useState('');
 const rec=useVideoStudio({view:'daily-plan',setError,setMessage:()=>{},onSaved:()=>{},onNavigate:()=>{}});
 const elapsed=useSyncExternalStore(rec.timer.subscribe,rec.timer.getSnapshot,rec.timer.getSnapshot);
 useEffect(()=>{rec.setDuration(props.limit);},[props.limit]);
 return <Capture {...props} phase={rec.cameraBusy?'starting':rec.phase} elapsed={rec.phase==='recording'?elapsed:rec.seconds} blob={rec.videoBlob} audio={rec.audioBlob} preview={rec.videoUrl} stream={rec.stream} player={rec.player} start={rec.phase==='ready'?rec.start:rec.openCamera} stop={rec.finish} reset={()=>{rec.release();rec.retake();}} captureError={error}/>;
}
function Capture({kind,limit,min,title,prompt,mode='free',phase,elapsed,blob,audio,preview,stream,player,start,stop,reset,captureError,onSaved,onPendingChange,canLink=true,saving}){
 const [consent,setConsent]=useState(false),[pending,setPending]=useState(false),[status,setStatus]=useState(null),[error,setError]=useState(''),[saved,setSaved]=useState(null),[linked,setLinked]=useState(false);
 const lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const busy=pending||saving||['starting','processing','recording','ready'].includes(phase)||(phase==='review'&&!linked);
 useEffect(()=>{onPendingChange?.(busy);return()=>onPendingChange?.(false);},[busy,onPendingChange]);
 useEffect(()=>{if(!busy)return;const warn=e=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[busy]);
 const canSave=phase==='review'&&elapsed>=min&&consent&&canLink&&!pending&&!saving&&!linked;
 async function submit(){
  if(!canSave||lock.current)return;lock.current=true;setPending(true);setError('');
  try{
   let record=saved;
   if(!record){
    const audioAnalysis=await measureAudioBlob(audio);
    if(kind==='video'){const {verifyPlayableVideoBlob}=await import('../../lib/mediaValidation.js');await verifyPlayableVideoBlob(blob);}
    const payload={blob,kind,title,mode,prompt,duration:elapsed,aiConsent:true,transcriptionAudio:kind==='video'?audio:null,audioAnalysis,onStatus:s=>{if(alive.current)setStatus(s);}};
    if(import.meta.env.PROD)record=await uploadRecordingDirect(payload);
    else{const fd=new FormData();fd.append(kind==='audio'?'voice':'video',blob,kind==='audio'?(blob.type.includes('mp4')?'voice.m4a':'voice.webm'):(blob.type.includes('mp4')?'video.mp4':'video.webm'));if(kind==='video'&&audio)fd.append('audio',audio,audio.type.includes('mp4')?'speech.m4a':'speech.webm');for(const [k,v] of Object.entries({title,mode,prompt,duration:elapsed,aiConsent:true}))fd.append(k,String(v));if(audioAnalysis)fd.append('audioAnalysis',JSON.stringify(audioAnalysis));record=await uploadViaServer(fd,{onStatus:payload.onStatus});}
    if(!record?.id||!record.transcript?.trim())throw Error('A saved transcript is required. Keep your local recording and retry.');
    if(!alive.current)return;setSaved(record);
   }
   if(await onSaved(record)===false)throw Error('Recording saved, but linking failed. Retry to link the same recording.');
   if(alive.current)setLinked(true);
  }catch(e){if(alive.current){setError(e.message);setStatus(null);}}finally{lock.current=false;if(alive.current)setPending(false);}
 }
 function retake(){reset();setSaved(null);setLinked(false);setConsent(false);setStatus(null);setError('');}
 return <section className="inline-speaking" aria-label="In-page speaking recorder">
 <div className="articulation-live"><div className="articulation-clock"><strong>{clock(Math.max(0,limit-elapsed))}</strong><span className="journey-meta">{phase==='recording'?'● Recording':linked?'Saved to your practice':'Time remaining'}</span></div><div className="journey-actions"><AsyncButton className="btn btn-primary btn-sm" pending={phase==='starting'} disabled={!['idle','ready'].includes(phase)||pending} onClick={()=>{window.speechSynthesis?.cancel();start();}}>{kind==='video'&&phase==='idle'?'Enable camera':'Start recording'}</AsyncButton><button className="btn btn-outline btn-sm" disabled={phase!=='recording'} onClick={stop}><Square size={14}/> Stop</button>{phase==='ready'&&<button className="btn btn-outline btn-sm" onClick={retake}>Close camera</button>}</div></div>
 {kind==='video'&&stream&&<video className="inline-speaking-video mirrored-preview" ref={player} autoPlay muted playsInline style={{transform:'scaleX(-1)'}}/>}
 {kind==='audio'&&phase==='recording'&&<div className="articulation-wave"><LiveVoiceWave stream={stream} active/></div>}
 <progress className="inline-record-progress" max={limit} value={elapsed} aria-label="Recording progress"/>
 {(captureError||error)&&<p role="alert">{captureError||error}</p>}
 {phase==='review'&&<div className="articulation-preview">{kind==='video'?<video className="inline-speaking-video" src={preview} controls playsInline/>:<audio controls src={preview}/>}<p>{clock(elapsed)} recorded · minimum {clock(min)} required</p>{!linked&&<><ConsentField checked={consent} onChange={setConsent} disabled={pending} title="Allow transcription and feedback" description="Save this recording to your Google Drive and send audio for required transcription and transcript coaching."/><div className="journey-actions"><AsyncButton className="btn btn-primary btn-sm" pending={pending||saving} disabled={!canSave} onClick={submit}>{saved?'Retry linking':'Submit & analyse'}</AsyncButton><button className="btn btn-outline btn-sm" disabled={pending||saving} onClick={retake}>Discard / retake</button><a className="btn btn-outline btn-sm" href={preview} download={'practice.'+(blob?.type.includes('mp4')?(kind==='audio'?'m4a':'mp4'):'webm')}>Download copy</a></div><UploadProgress state={status}/></>}{linked&&<p className="journey-evidence">Recording saved and linked.</p>}{saved&&<details className="daily-grammar-details"><summary>Transcript and feedback</summary><p>{saved.analysis?.summary||'Transcript saved. Coaching may be unavailable.'}</p>{(saved.analysis?.improvements||[]).map((tip,i)=><p key={i}>{tip}</p>)}<p>{saved.transcript}</p></details>}</div>}
 </section>;
}
export default function InlineSpeakingRecorder({audioOnly=false,videoOnly=false,disabled=false,...props}){
 const [kind,setKind]=useState(null);
 return <div className="inline-speaking-root">{!kind?<div className="journey-actions">{!audioOnly&&<button className="btn btn-primary btn-sm" disabled={disabled} onClick={()=>setKind('video')}><Video size={15}/> Record video here</button>}{!videoOnly&&<button className="btn btn-outline btn-sm" disabled={disabled} onClick={()=>setKind('audio')}><Mic size={15}/> Record audio here</button>}</div>:kind==='audio'?<AudioCapture {...props} kind={kind}/>:<VideoCapture {...props} kind={kind}/>}</div>;
}
