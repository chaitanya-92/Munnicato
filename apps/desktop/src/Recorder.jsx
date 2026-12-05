import React,{useEffect,useRef,useState} from 'react';
import {Mic,Video,Square,Shuffle,ShieldCheck} from 'lucide-react';
import {SPEAKING_TOPICS} from '../../../src/config/speakingTopics.js';
import {saveRecording} from './storage.js';
export default function Recorder({kind,prompt,onSaved,onBusy}){
 const [stream,setStream]=useState(null),[phase,setPhase]=useState('idle'),[blob,setBlob]=useState(null),[url,setUrl]=useState(''),[seconds,setSeconds]=useState(0),[error,setError]=useState(''),[title,setTitle]=useState(prompt||'Daily speaking practice');
 const preview=useRef(null),capture=useRef(null),recorder=useRef(null),clock=useRef(0),alive=useRef(true);
 const active=phase==='recording';
 useEffect(()=>{onBusy?.(phase!=='idle');return()=>onBusy?.(false);},[phase,onBusy]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;capture.current?.getTracks().forEach(t=>t.stop());};},[]);
 useEffect(()=>{if(preview.current&&stream)preview.current.srcObject=stream;},[stream]);
 useEffect(()=>{if(!blob)return;const objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);return()=>URL.revokeObjectURL(objectUrl);},[blob]);
 useEffect(()=>{if(!active)return;const timer=setInterval(()=>{const n=Math.floor((Date.now()-clock.current)/1000);setSeconds(n);if(n>=300&&recorder.current?.state==='recording')recorder.current.stop();},250);return()=>clearInterval(timer);},[active]);
 function release(){capture.current?.getTracks().forEach(t=>t.stop());capture.current=null;setStream(null);}
 async function enable(){
   setError('');setPhase('opening');
   try{const next=await navigator.mediaDevices.getUserMedia({audio:true,video:kind==='video'?{width:{ideal:1280},height:{ideal:720}}:false});
    if(!alive.current){next.getTracks().forEach(t=>t.stop());return;}capture.current=next;setStream(next);setPhase('ready');
   }catch(e){if(alive.current){setError('Camera or microphone unavailable: '+e.message);setPhase('idle');}}
 }
 function start(){
   try{
     const r=new MediaRecorder(capture.current);const parts=[];recorder.current=r;
     r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
     r.onerror=()=>{release();setError('Recording failed. Please retry.');setPhase('idle');};
     r.onstop=()=>{release();if(!alive.current)return;const media=new Blob(parts,{type:r.mimeType||parts[0]?.type||''});if(!media.size){setError('No recording captured.');setPhase('idle');return;}setSeconds(Math.max(1,Math.round((Date.now()-clock.current)/1000)));setBlob(media);setPhase('review');};
     clock.current=Date.now();setSeconds(0);r.start(1000);setPhase('recording');
   }catch(e){setError(e.message);release();setPhase('idle');}
 }
 async function save(){
   if(!blob||phase!=='review')return;
   setPhase('saving');setError('');
   try{await saveRecording({id:crypto.randomUUID(),kind,title:title.trim()||'Speaking practice',duration:seconds,createdAt:new Date().toISOString(),mime:blob.type,blob});setBlob(null);setUrl('');setPhase('idle');onSaved();}
   catch(e){setError('Local save failed: '+e.message);setPhase('review');}
 }
 function discard(){release();setBlob(null);setUrl('');setPhase('idle');}
 return <section className="offline-panel offline-recording-studio"><h2>{kind==='video'?'Video studio':'Voice studio'}</h2><p>Five-minute private practice. No transcription or AI. Saved recordings stay on this device.</p>
 <label>Topic <input value={title} onChange={e=>setTitle(e.target.value)} disabled={active||phase==='saving'}/></label><button className="btn btn-outline btn-sm" disabled={phase!=='idle'} onClick={()=>setTitle(SPEAKING_TOPICS[Math.floor(Math.random()*SPEAKING_TOPICS.length)].title)}><Shuffle size={15}/> Suggest topic</button>
 <div className="offline-preview">{kind==='video'&&stream&&<video ref={preview} autoPlay muted playsInline style={{transform:'scaleX(-1)'}}/>}{kind==='video'&&blob&&<video src={url} controls playsInline/>}{kind==='audio'&&blob&&<audio src={url} controls/>}{!blob&&(!stream||kind==='audio')&&<div style={{display:'grid',justifyItems:'center',gap:10}}>{kind==='video'?<Video size={42} strokeWidth={1.3}/>:<Mic size={42} strokeWidth={1.3}/>}<strong>{active?'Recording…':'Private '+kind+' practice'}</strong></div>}</div>
 <div className="offline-actions" role="status"><strong style={{fontVariantNumeric:'tabular-nums',fontSize:20}}>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')} / 05:00</strong><span>{phase==='idle'?'Ready to set up':phase}</span><progress className="progress progress-primary" max={300} value={seconds} style={{flex:1,minWidth:80}}/></div>{error&&<p role="alert">{error}</p>}
 <div className="offline-actions">{phase==='idle'&&<button className="btn btn-primary" onClick={enable}>Enable {kind==='video'?'camera & mic':'microphone'}</button>}
 <button className="btn btn-primary" disabled={phase!=='ready'} onClick={start}>Start recording</button><button className="btn btn-outline" disabled={!active} onClick={()=>recorder.current?.stop()}>Stop recording</button>
 {phase==='ready'&&<button className="btn btn-ghost" onClick={discard}>Turn off</button>}{phase==='review'&&<><button className="btn btn-primary" onClick={save}>Save locally</button><button className="btn btn-outline" onClick={discard}>Discard</button></>}{phase==='saving'&&<span>Saving locally…</span>}</div></section>;
}
