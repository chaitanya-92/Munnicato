import React,{useEffect,useMemo,useRef,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {Video,ArrowRight,Square,RotateCcw,CloudUpload,CheckCircle2,TrendingUp,ShieldCheck,ExternalLink,VideoOff,X,RefreshCw,Search} from 'lucide-react';
import {PRACTICE_MODES} from './config/practice.js';
import {request} from './lib/api.js';
import {clock,totalScore} from './lib/format.js';
import Header from './components/Header.jsx';
import Heading from './components/Heading.jsx';
import Logo from './components/Logo.jsx';
import DaisyDropdown from './components/DaisyDropdown.jsx';
import DeleteConfirm from './components/DeleteConfirm.jsx';
import RecordingDetails from './components/RecordingDetails.jsx';
export default function App(){
 const [view,setView]=useState(()=>{const v=window.location.hash.slice(1);return ['studio','insights','recordings'].includes(v)?v:'studio'}),[pendingDelete,setPendingDelete]=useState(null),[search,setSearch]=useState(''),[aiConsent,setAiConsent]=useState(false),[status,setStatus]=useState(null),[records,setRecords]=useState([]),[mode,setMode]=useState('free'),[topic,setTopic]=useState(''),[duration,setDuration]=useState(300),[phase,setPhase]=useState('idle'),[stream,setStream]=useState(null),[seconds,setSeconds]=useState(0),[videoBlob,setVideoBlob]=useState(null),[audioBlob,setAudioBlob]=useState(null),[selected,setSelected]=useState(null),[error,setError]=useState(''),[message,setMessage]=useState(''),[saving,setSaving]=useState(false),[cameras,setCameras]=useState([]),[mics,setMics]=useState([]),[cameraId,setCameraId]=useState(''),[micId,setMicId]=useState('');
 const prefersReduced=useReducedMotion();
 const navigate=(next,force=false)=>{if(next!=='studio'&&!force&&(phase==='recording'||phase==='review')){setError('Save or discard your current recording before switching views.');return}if(next!=='studio'){media.current?.getTracks().forEach(t=>t.stop());media.current=null;setStream(null);setPhase('idle')}setView(next);window.history.pushState(null,'','#'+next);window.scrollTo({top:0,behavior:'instant'})};
 useEffect(()=>{const change=()=>{const v=window.location.hash.slice(1);const next=['studio','insights','recordings'].includes(v)?v:'studio';setView(next)};window.addEventListener('hashchange',change);window.addEventListener('popstate',change);return()=>{window.removeEventListener('hashchange',change);window.removeEventListener('popstate',change)}},[]);
 const player=useRef(),media=useRef(),videoRec=useRef(),audioRec=useRef(),videoParts=useRef([]),audioParts=useRef([]),interval=useRef(),startAt=useRef(0);
 const videoUrl=useMemo(()=>videoBlob?URL.createObjectURL(videoBlob):null,[videoBlob]);
 useEffect(()=>()=>{if(videoUrl)URL.revokeObjectURL(videoUrl)},[videoUrl]);
 const load=async()=>{try{const data=await request('/api/status');setStatus(data);if(data.connected){try{setRecords(await request('/api/recordings'))}catch(e){setRecords([]);setError('Signed in, but recordings could not load: '+e.message)}}else setRecords([])}catch(e){setError('Unable to reach the Munnicato backend. Start npm run dev and check port 3000.')}};
 useEffect(()=>{const url=new URL(window.location.href);const code=url.searchParams.get('auth_error');if(code){const errors={not_approved:'This account is not approved. Check ALLOWED_GOOGLE_EMAILS and restart the backend.',no_approved_emails:'Add at least one address to ALLOWED_GOOGLE_EMAILS in .env.',oauth_unconfigured:'Google OAuth credentials are missing.',google_denied:'Google login was cancelled or denied.',invalid_state:'Login session expired. Please retry.',session_error:'The session could not be saved.',login_failed:'Google login failed. Check OAuth client settings and test users.'};setError(errors[code]||'Sign-in failed. Please retry.');url.searchParams.delete('auth_error');window.history.replaceState({},'',url.pathname+url.search+url.hash)}load();return()=>{clearInterval(interval.current);media.current?.getTracks().forEach(t=>t.stop())}},[]);
 const modes=status?.modes||PRACTICE_MODES,chosen=modes.find(m=>m.id===mode)||modes[0];
 const release=()=>{media.current?.getTracks().forEach(t=>t.stop());media.current=null;setStream(null);setPhase('idle')};
 const openCamera=async()=>{setError('');if(!navigator.mediaDevices?.getUserMedia)return setError('Camera needs HTTPS or localhost');try{media.current?.getTracks().forEach(t=>t.stop());const s=await navigator.mediaDevices.getUserMedia({video:cameraId?{deviceId:{ideal:cameraId}}:{width:{ideal:1280},height:{ideal:720},facingMode:'user'},audio:micId?{deviceId:{ideal:micId}}:{echoCancellation:true,noiseSuppression:true}});media.current=s;setStream(s);setPhase('ready');const devices=await navigator.mediaDevices.enumerateDevices();setCameras(devices.filter(x=>x.kind==='videoinput'));setMics(devices.filter(x=>x.kind==='audioinput'))}catch(e){setError('Camera permission error: '+e.message)}};
 useEffect(()=>{if(player.current&&stream){player.current.srcObject=stream;player.current.play().catch(()=>{})}},[stream,phase,view]);
 const finish=()=>{clearInterval(interval.current);if(videoRec.current?.state!=='inactive')videoRec.current?.stop();if(audioRec.current?.state!=='inactive')audioRec.current?.stop();setPhase('review')};
 const start=()=>{try{videoParts.current=[];audioParts.current=[];setVideoBlob(null);setAudioBlob(null);const vm=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const am=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));const vr=new MediaRecorder(media.current,vm?{mimeType:vm,videoBitsPerSecond:1400000}:{});const ar=new MediaRecorder(new MediaStream(media.current.getAudioTracks()),am?{mimeType:am}:{});vr.ondataavailable=e=>e.data.size&&videoParts.current.push(e.data);ar.ondataavailable=e=>e.data.size&&audioParts.current.push(e.data);vr.onstop=()=>setVideoBlob(new Blob(videoParts.current,{type:vr.mimeType||'video/webm'}));ar.onstop=()=>setAudioBlob(new Blob(audioParts.current,{type:ar.mimeType||'audio/webm'}));vr.start(1000);ar.start(1000);videoRec.current=vr;audioRec.current=ar;startAt.current=Date.now();setSeconds(0);setPhase('recording');interval.current=setInterval(()=>setSeconds(prev=>{const n=Math.floor((Date.now()-startAt.current)/1000);if(n>=duration){queueMicrotask(finish);return duration}return n}),250)}catch(e){setError('Unable to record: '+e.message)}};
 const retake=()=>{setVideoBlob(null);setAudioBlob(null);setSeconds(0);setPhase(stream?'ready':'idle')};
 const save=async()=>{if(!status?.connected)return setError('Connect your Google account first');if(!videoBlob)return;setSaving(true);setError('');setMessage('Uploading to your Google Drive…');const fd=new FormData();fd.append('video',videoBlob,videoBlob.type.includes('mp4')?'video.mp4':'video.webm');if(audioBlob)fd.append('audio',audioBlob,audioBlob.type.includes('mp4')?'speech.m4a':'speech.webm');fd.append('mode',mode);fd.append('title',chosen.name);fd.append('prompt',topic||chosen.prompt);fd.append('duration',String(seconds||duration));fd.append('aiConsent',aiConsent?'true':'false');try{const saved=await request('/api/recordings',{method:'POST',body:fd});setRecords(r=>[saved,...r]);setSelected(saved);setMessage('Saved to Google Drive.');retake();release();navigate('recordings',true)}catch(e){setError(e.message);setMessage('')}finally{setSaving(false)}};
 const remove=async(r)=>{try{await request('/api/recordings/'+r.id,{method:'DELETE'});setRecords(a=>a.filter(x=>x.id!==r.id));setSelected(null);setPendingDelete(null);setMessage('Recording deleted from Drive and library.')}catch(e){setError(e.message);setPendingDelete(null)}};
 const confirmDelete=(r)=>setPendingDelete(r);
 const logout=async()=>{await request('/api/logout',{method:'POST'});setStatus(s=>({...s,connected:false,user:null}));setRecords([]);release()};
 const [visibleCount,setVisibleCount]=useState(12);
 const filteredRecords=records.filter(r=>([r.title,r.prompt,r.mode].join(' ')).toLowerCase().includes(search.trim().toLowerCase()));
 const today=new Date().toDateString(),todays=records.filter(r=>new Date(r.createdAt).toDateString()===today),rated=records.map(r=>totalScore(r.analysis)).filter(x=>x!=null),avg=rated.length?Math.round(rated.reduce((a,b)=>a+b,0)/rated.length):null;
 return <div data-theme="munnicato" className="workspace-shell min-h-screen"><Header status={status} logout={logout} view={view} navigate={navigate}/><main id="home" className="max-w-7xl mx-auto px-3 md:px-5 pb-3">
 <div className="tabs tabs-box bg-base-200 sm:hidden mt-4 w-full grid grid-cols-3" role="tablist" aria-label="App sections">{[['studio','Studio'],['insights','Insights'],['recordings','Recordings']].map(([id,name])=><button type="button" role="tab" aria-selected={view===id} key={id} className={'tab '+(view===id?'tab-active':'')} onClick={()=>navigate(id)}>{name}</button>)}</div>
 <AnimatePresence mode="wait" initial={false}><motion.div key={view} initial={prefersReduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={prefersReduced?{opacity:1}:{opacity:0,y:-8}} transition={{duration:prefersReduced?0:0.2,ease:'easeOut'}}>
 
{view==='studio'&&<>
 {status&&!status.oauthConfigured&&<div className="alert bg-white border-pink-200 mb-6"><ShieldCheck/><span>Google OAuth is not configured yet. Add your credentials in the server environment to activate cloud storage.</span></div>}
 <section id="studio" className="studio-workspace max-w-5xl mx-auto pt-3 md:pt-4 pb-2">
 <div className="card bg-base-100 border border-base-300 shadow-sm p-3 md:p-4">
  <div className="flex justify-between gap-3 items-center mb-2">
   <div><h3 className="font-semibold text-sm">Studio</h3><p className="text-[11px] text-base-content/50">Record and save to Google Drive · 5 minute sessions</p></div>
   <span className={'badge badge-sm border-0 '+(phase==='recording'?'badge-error':'bg-pink-50 text-primary')}>{phase==='recording'?'● Recording':phase==='review'?'Review':'Ready'}</span>
  </div>
  <div className="studio-preview rounded-lg overflow-hidden bg-[#29232b] flex items-center justify-center relative">
   {phase==='review'&&videoBlob?<video src={videoUrl} controls playsInline className="h-full w-full"/>:stream?<video ref={player} autoPlay muted playsInline className="w-full h-full scale-x-[-1]"/>:<div className="text-white/75 text-center"><Video size={40} className="mx-auto mb-3"/><b className="text-sm text-white">Camera preview</b><p className="text-xs mt-2">Enable camera and microphone to begin</p></div>}
   {phase==='recording'&&<div className="absolute top-3 left-3 bg-black/70 text-white rounded-lg px-3 py-1.5 font-mono text-xs"><span className="text-red-500 rec-dot">●</span> {clock(seconds)} / {clock(duration)}</div>}
  </div>
  <div className="studio-toolbar flex flex-wrap gap-3 items-center justify-between pt-3 pb-2">
   <div className="flex flex-wrap items-center gap-2">
    {phase==='idle'&&<button className="btn btn-primary btn-sm" onClick={openCamera}><Video size={15}/> Enable camera</button>}
    {phase==='ready'&&<><button className="btn btn-primary btn-sm" onClick={start}><span className="text-[10px]">●</span> Start recording</button><button className="btn btn-ghost btn-sm" onClick={release}><VideoOff size={15}/> Turn off</button></>}
    {phase==='recording'&&<button className="btn btn-error btn-sm" onClick={finish}><Square size={14}/> Stop recording</button>}
    {phase==='review'&&<><button className="btn btn-outline btn-sm border-base-300" onClick={retake}><RotateCcw size={14}/> Retake</button><button disabled={!videoBlob||!status?.connected||saving} className="btn btn-primary btn-sm" onClick={save}>{saving?<span className="loading loading-spinner loading-xs"/>:<CloudUpload size={15}/>} {saving?'Uploading…':'Save to Google Drive'}</button></>}
   </div>
   <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
    <div className="w-40 max-w-[calc(50vw-28px)]"><DaisyDropdown label="Camera device" value={cameraId} disabled={phase==='recording'} onChange={setCameraId} options={[{value:'',label:'Default camera'},...cameras.map((d,i)=>({value:d.deviceId,label:d.label||'Camera '+(i+1)}))]}/></div>
    <div className="w-44 max-w-[calc(50vw-28px)]"><DaisyDropdown label="Microphone device" value={micId} disabled={phase==='recording'} onChange={setMicId} options={[{value:'',label:'Default microphone'},...mics.map((d,i)=>({value:d.deviceId,label:d.label||'Microphone '+(i+1)}))]}/></div>
    {stream&&phase!=='recording'&&<button className="btn btn-ghost btn-sm btn-square" title="Apply selected camera and microphone" aria-label="Apply selected devices" onClick={openCamera}><RefreshCw size={15}/></button>}
   </div>
  </div>
  <label className="flex gap-2 text-[11px] leading-4 text-base-content/60 items-center border-t border-base-300 pt-2">
   <input type="checkbox" className="checkbox checkbox-primary checkbox-xs" checked={aiConsent} onChange={e=>setAiConsent(e.target.checked)}/>
   <span>Allow AI transcription and speech feedback. Audio is sent to the configured AI provider only with consent.</span>
  </label>
 </div>
 </section>
 </>}
 {view==='insights'&&<section id="progress" className="scroll-mt-28 mt-9 mb-16"><Heading small="02 / YOUR GROWTH" title="Progress overview" detail="Measure consistency and celebrate small improvements."/><div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">{[['Total recordings',records.length],['Recorded today',todays.length+' / 5'],['AI score average',avg===null?'—':avg+'/100'],['Practice time',Math.floor(records.reduce((a,b)=>a+(b.duration||0),0)/60)+' min']].map(([k,v])=><div key={k} className="card bg-white border border-pink-100 p-5"><p className="text-xs text-[#987d8b]">{k}</p><b className="text-3xl mt-3">{v}</b></div>)}</div><div className="grid lg:grid-cols-2 gap-4"><div className="card bg-white border border-pink-100 p-6"><h3 className="font-bold mb-4">Five daily sessions</h3>{PRACTICE_MODES.slice(0,5).map(m=><div key={m.id} className="flex justify-between items-center bg-pink-50 rounded-xl px-4 py-3 mb-2 text-sm"><span>{m.name}</span>{todays.some(r=>r.mode===m.id)?<span className="text-success flex gap-1 items-center"><CheckCircle2 size={15}/> Done</span>:<span className="text-[#ad96a5]">To do</span>}</div>)}</div><div className="card bg-white border border-pink-100 p-6"><h3 className="font-bold mb-2">Recent feedback</h3><p className="text-xs text-[#9a8290] mb-4">AI ratings reflect text-based coaching only.</p>{records.filter(r=>totalScore(r.analysis)!=null).length?<div className="flex items-end h-44 gap-2 border-b border-pink-100">{records.filter(r=>totalScore(r.analysis)!=null).slice(0,12).reverse().map(r=><div key={r.id} title={r.title+': '+totalScore(r.analysis)} className="bg-primary/70 rounded-t-lg flex-1" style={{height:totalScore(r.analysis)+'%'}}/>)}</div>:<div className="bg-pink-50 rounded-xl h-44 flex flex-col justify-center items-center text-center text-sm text-[#967e8c]"><TrendingUp className="text-primary mb-3"/>Your first AI analysis will appear here.</div>}</div></div></section>}

 {view==='recordings'&&<section id="library" className="mt-9">
 <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
  <Heading small="YOUR VIDEO LIBRARY" title="Recordings" detail="Replay sessions and review your speaking feedback."/>
  <div className="flex flex-wrap gap-2 items-center">
   <label className="input input-bordered flex items-center gap-2 w-full sm:w-52"><Search size={16} className="opacity-55"/><input type="search" value={search} onChange={e=>{setSearch(e.target.value);setVisibleCount(12)}} placeholder="Search recordings" className="grow min-w-0" aria-label="Search recordings"/></label>
   {status?.connected&&<button type="button" onClick={load} className="btn btn-outline btn-sm"><RefreshCw size={15}/> Refresh</button>}
  </div>
 </div>
 {filteredRecords.length?
 <><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{filteredRecords.slice(0,visibleCount).map(r=><article key={r.id} className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
 <div className="relative aspect-video bg-[#211b24]"><video src={'/api/recordings/'+r.id+'/video'} preload="metadata" controls playsInline className="h-full w-full" aria-label={'Playback: '+r.title}/></div>
 <div className="card-body p-4 gap-2"><div className="flex items-start justify-between gap-2"><h3 className="card-title text-base">{r.title}</h3>{totalScore(r.analysis)!=null&&<span className="badge badge-primary badge-outline whitespace-nowrap">{totalScore(r.analysis)}/100</span>}</div>
 <p className="text-sm text-base-content/55">{new Date(r.createdAt).toLocaleString()} · {clock(r.duration||0)}</p>
 <p className="line-clamp-2 text-sm text-base-content/70">{r.prompt||'Speaking practice'}</p>
 <div className="card-actions mt-2"><button type="button" className="btn btn-primary btn-sm" onClick={()=>setSelected(r)}>View feedback <ArrowRight size={14}/></button><a className="btn btn-ghost btn-sm" href={r.driveUrl} target="_blank" rel="noreferrer">Drive <ExternalLink size={14}/></a></div>
 </div></article>)}</div>{filteredRecords.length>visibleCount&&<div className="text-center mt-7"><button type="button" className="btn btn-outline" onClick={()=>setVisibleCount(v=>v+12)}>Load more recordings</button></div>}</>:
 <div className="card border border-dashed border-base-300 bg-base-100"><div className="card-body items-center text-center py-14"><Video size={33} className="text-primary mb-2"/><h3 className="card-title">{search?'No matching recordings':'Your video library is ready'}</h3><p className="text-sm text-base-content/60">{search?'Try a different search term.':status?.connected?'Record your first session to see it here.':'Sign in with an approved Google account to view your videos.'}</p><div className="card-actions mt-3"><button type="button" className="btn btn-primary" onClick={()=>navigate('studio')}>Open studio</button></div></div></div>}
 </section>}
 </motion.div></AnimatePresence>

 {view!=='studio'&&<footer className="border-t border-pink-100 mt-8 pt-4 pb-3 flex flex-col sm:flex-row justify-between gap-4 items-center"><Logo/><p className="text-xs text-[#a18b9a]">Made for voices in progress. One day at a time.</p></footer>}</main>
 {(error||message)&&<div className="toast toast-end toast-top z-[120]"><div role="status" className={'alert shadow-lg max-w-md '+(error?'alert-error':'alert-success')}><span className="text-sm">{error||message}</span><button type="button" className="btn btn-ghost btn-sm btn-square" onClick={()=>{setError('');setMessage('')}} aria-label="Dismiss notification"><X size={15}/></button></div></div>}
 {selected&&<RecordingDetails key={selected.id} record={selected} close={()=>setSelected(null)} remove={confirmDelete}/>}
 {pendingDelete&&<DeleteConfirm key={pendingDelete.id} record={pendingDelete} cancel={()=>setPendingDelete(null)} confirm={()=>remove(pendingDelete)}/>}
 </div>
}