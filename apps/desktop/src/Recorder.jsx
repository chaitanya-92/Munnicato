import {requestMedia,mediaPermissionMessage} from '../../../src/lib/mediaPermissions.js';
import MediaPermissions from './MediaPermissions.jsx';
import SelectControl from '../../../src/components/ui/SelectControl.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {Mic,Video,Square,Shuffle,ShieldCheck,Timer,Settings2,Camera} from 'lucide-react';
import StudioTopic,{suggestSpeakingTopic} from './StudioTopic.jsx';
import {saveRecording,isNative,beginDraft,appendDraft,promoteDraft,discardDraft} from './storage.js';
export default function Recorder({kind,prompt,onSaved,onBusy}){
 const [stream,setStream]=useState(null),[phase,setPhase]=useState('idle'),[blob,setBlob]=useState(null),[url,setUrl]=useState(''),[seconds,setSeconds]=useState(0),[error,setError]=useState(''),[title,setTitle]=useState(()=>prompt||suggestSpeakingTopic());
 const [devices,setDevices]=useState([]),[camera,setCamera]=useState(''),[microphone,setMicrophone]=useState(''),[mirror,setMirror]=useState(true),[wave,setWave]=useState(Array(32).fill(3)),[target,setTarget]=useState(300);
 const preview=useRef(null),capture=useRef(null),recorder=useRef(null),clock=useRef(0),stoppedAt=useRef(0),alive=useRef(true);
 const draft=useRef(null),writes=useRef(Promise.resolve()),offset=useRef(0),writeError=useRef(null);
 const active=phase==='recording',opening=useRef(false);
 useEffect(()=>{onBusy?.(phase!=='idle');return()=>onBusy?.(false);},[phase,onBusy]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;capture.current?.getTracks().forEach(t=>t.stop());};},[]);
 useEffect(()=>{if(preview.current&&stream){preview.current.srcObject=stream;void preview.current.play().catch(()=>{});}},[stream]);
 useEffect(()=>{if(!blob)return;const objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);return()=>URL.revokeObjectURL(objectUrl);},[blob]);
 useEffect(()=>{if(!active)return;const timer=setInterval(()=>{const n=Math.floor((Date.now()-clock.current)/1000);setSeconds(n);if(n>=target&&recorder.current?.state==='recording')recorder.current.stop();},250);return()=>clearInterval(timer);},[active,target]);
 function release(){capture.current?.getTracks().forEach(t=>t.stop());capture.current=null;setStream(null);}
 useEffect(()=>{if(!stream)return;let context,frame,source;try{context=new (window.AudioContext||window.webkitAudioContext)();void context.resume().catch(()=>{});source=context.createMediaStreamSource(stream);const analyser=context.createAnalyser();analyser.fftSize=128;source.connect(analyser);const data=new Uint8Array(analyser.frequencyBinCount);let last=0;const tick=now=>{if(now-last>75){analyser.getByteFrequencyData(data);setWave(Array.from({length:32},(_,i)=>3+Math.round(data[i]/255*32)));last=now;}frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);}catch{}return()=>{cancelAnimationFrame(frame);source?.disconnect();void context?.close().catch(()=>{});};},[stream]);
 useEffect(()=>{navigator.mediaDevices?.enumerateDevices().then(setDevices).catch(()=>{});},[]);
 async function enable(){
   if(opening.current||capture.current)return;opening.current=true;setError('');setPhase('opening');
   try{const next=await requestMedia({audio:microphone?{deviceId:{exact:microphone}}:true,video:kind==='video'?{width:{ideal:1280},height:{ideal:720},...(camera?{deviceId:{exact:camera}}:{})}:false},{isCurrent:()=>alive.current});
    if(!alive.current){next.getTracks().forEach(t=>t.stop());return;}capture.current=next;setStream(next);setPhase('ready');navigator.mediaDevices.enumerateDevices().then(setDevices).catch(()=>{});
   }catch(e){if(alive.current){setError(mediaPermissionMessage(e,kind==='video'?['camera','microphone']:['microphone']));setPhase('idle');}}finally{opening.current=false;}
 }
 async function start(){
 setPhase('opening');setError('');writeError.current=null;draft.current=null;offset.current=0;writes.current=Promise.resolve();
   try{
     const r=new MediaRecorder(capture.current);const parts=[];recorder.current=r;
     const meta={id:crypto.randomUUID(),kind,title:title.trim()||'Speaking practice',duration:0,createdAt:new Date().toISOString(),mime:r.mimeType||(kind==='video'?'video/mp4':'audio/mp4')};
 if(isNative()){await beginDraft(meta);draft.current=meta;}
 r.ondataavailable=e=>{if(!e.data.size)return;parts.push(e.data);if(draft.current){writes.current=writes.current.then(async()=>{offset.current=await appendDraft(meta.id,offset.current,e.data);}).catch(err=>{writeError.current=err;if(alive.current)setError('Recording checkpoint failed: '+String(err));});}};
     r.onerror=()=>{release();setError('Recording failed. Please retry.');setPhase('idle');};
     r.onstop=async()=>{stoppedAt.current=Date.now();release();await writes.current;if(!alive.current)return;const media=new Blob(parts,{type:r.mimeType||parts[0]?.type||''});if(!media.size){setError('No recording captured.');setPhase('idle');return;}setSeconds(Math.max(1,Math.round((stoppedAt.current-clock.current)/1000)));setBlob(media);setPhase('review');};
     clock.current=Date.now();setSeconds(0);r.start(1000);setPhase('recording');
   }catch(e){setError(e.message);release();setPhase('idle');}
 }
 async function save(){
   if(!blob||phase!=='review')return;
   setPhase('saving');setError('');
   try{await writes.current;const value={...(draft.current||{id:crypto.randomUUID(),createdAt:new Date().toISOString()}),kind,title:title.trim()||'Speaking practice',duration:seconds,mime:blob.type};if(draft.current&&!writeError.current&&offset.current===blob.size){await promoteDraft(value);}else{await saveRecording({...value,id:crypto.randomUUID(),blob});if(draft.current)await discardDraft(draft.current.id).catch(()=>{});}draft.current=null;setBlob(null);setUrl('');setPhase('idle');onSaved();}
   catch(e){setError('Local save failed: '+String(e));setPhase('review');}
 }
 async function discard(){if(draft.current){if(!confirm('Discard this recording and recovery copy?'))return;try{await writes.current;await discardDraft(draft.current.id);draft.current=null;}catch(e){setError(String(e));return;}}release();setBlob(null);setUrl('');setPhase('idle');}
 return <section className="offline-recording-studio"><div className="offline-page-intro"><div><span className="offline-eyebrow">PRIVATE SPEAKING STUDIO</span><h1>{kind==='video'?'Video studio':'Voice studio'}</h1><p>Practise with a purpose. Record, reflect and improve.</p></div></div><div className="studio-grid"><div className="offline-panel studio-config"><h3><Settings2 size={16}/> Session setup</h3>
 <p className="studio-setup-hint">Choose your duration and devices. Your speaking topic appears above the preview.</p>
 <div className="muni-field"><span className="muni-field-label">Session duration</span><SelectControl label="Session duration" value={target} disabled={phase!=='idle'||!!prompt} onChange={setTarget} options={[60,120,180,300,600].map(n=>({value:n,label:n/60+' minute'+(n===60?'':'s')}))}/></div><div className="offline-device-grid"><div className="muni-field"><span className="muni-field-label">Microphone</span><SelectControl label="Microphone" disabled={phase!=='idle'} value={microphone} onChange={setMicrophone} options={[{value:'',label:'System default'},...devices.filter(x=>x.kind==='audioinput'&&x.deviceId).map((x,i)=>({value:x.deviceId,label:x.label||'Microphone '+(i+1)}))]}/></div>{kind==='video'&&<div className="muni-field"><span className="muni-field-label">Camera</span><SelectControl label="Camera" disabled={phase!=='idle'} value={camera} onChange={setCamera} options={[{value:'',label:'System default'},...devices.filter(x=>x.kind==='videoinput'&&x.deviceId).map((x,i)=>({value:x.deviceId,label:x.label||'Camera '+(i+1)}))]}/></div>}</div>{kind==='video'&&<label><input type="checkbox" checked={mirror} onChange={e=>setMirror(e.target.checked)}/> Mirror camera preview</label>}<p className="studio-privacy"><ShieldCheck size={16}/> Saved only on this device.</p></div><div className="offline-panel studio-capture"><div className="studio-status"><span>{kind==='video'?<Camera size={16}/>:<Mic size={16}/>} {kind==='video'?'Camera preview':'Microphone preview'}</span><span data-active={active}>{active?'● Recording':phase==='ready'?'Ready':phase==='review'?'Review':'Private'}</span></div><StudioTopic title={title} onChange={setTitle} assigned={Boolean(prompt)} locked={phase!=='idle'&&phase!=='ready'}/><div className="offline-preview">{kind==='video'&&stream&&<video ref={preview} autoPlay muted playsInline style={{transform:mirror?'scaleX(-1)':'none'}}/>}{kind==='video'&&blob&&<video src={url} controls playsInline/>}{kind==='audio'&&blob&&<audio src={url} controls/>}{!blob&&(!stream||kind==='audio')&&<div style={{display:'grid',justifyItems:'center',gap:10}}>{kind==='video'?<Video size={42} strokeWidth={1.3}/>:<Mic size={42} strokeWidth={1.3}/>}<strong>{active?'Recording…':'Private '+kind+' practice'}</strong></div>}</div>
 {stream&&<div className="offline-wave" aria-label="Live microphone level">{wave.map((h,i)=><span key={i} style={{height:h,background:'#2d705a'}}/>)}</div>}<div className="offline-actions" role="status"><strong style={{fontVariantNumeric:'tabular-nums',fontSize:20}}>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')} / {String(Math.floor(target/60)).padStart(2,'0')}:00</strong><span>{phase==='idle'?'Ready to set up':phase}</span><progress className="progress progress-primary" max={target} value={seconds} style={{flex:1,minWidth:80}}/></div>{error&&<p role="alert">{error}</p>}{phase==='idle'&&error&&<MediaPermissions kinds={kind==='video'?['camera','microphone']:['microphone']}/>}
 <div className="offline-actions">{phase==='opening'&&<span role="status">Waiting for device access…</span>}{phase==='idle'&&<button className="btn btn-primary" onClick={enable}>Enable {kind==='video'?'camera & mic':'microphone'}</button>}
 <button className="btn btn-primary" disabled={phase!=='ready'} onClick={start}>Start recording</button><button className="btn btn-outline" disabled={!active} onClick={()=>recorder.current?.stop()}>Stop recording</button>
 {phase==='ready'&&<button className="btn btn-ghost" onClick={discard}>Turn off</button>}{phase==='review'&&<><button className="btn btn-primary" onClick={save}>Save locally</button><button className="btn btn-outline" onClick={discard}>Discard</button></>}{phase==='saving'&&<span>Saving locally…</span>}</div></div></div></section>;
}
