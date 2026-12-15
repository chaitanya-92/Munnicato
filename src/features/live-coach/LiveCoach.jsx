import React,{useEffect,useRef,useState} from 'react';
import {Mic,MicOff,Video,VideoOff,PhoneOff,Send,Volume2} from 'lucide-react';
import {request} from '../../lib/api.js';
import CoachAvatar from './CoachAvatar.jsx';
import {openCoachMic,captureCoachTurn} from './microphone.js';
import './live-coach.css';

const coaches={Emma:'Fluency coach',Priya:'Interview and workplace coach',Alex:'Public speaking coach'};
const modes={casual:'Everyday conversation',interview:'Job interview',professional:'Workplace communication',storytelling:'Storytelling',debate:'Debate',presentation:'Presentation Q&A'};
const greetings={casual:'What is something interesting that happened to you recently?',interview:'Tell me a little about yourself and the role you are preparing for.',professional:'Imagine we are meeting a new client. How would you introduce yourself?',storytelling:'Tell me about a memorable experience. What happened?',debate:'Should technology make our lives easier or more challenging? What do you think?',presentation:'What topic would you like to present today?'};
export default function LiveCoach(){
  const [coach,setCoach]=useState('Emma'),[mode,setMode]=useState('casual'),[level,setLevel]=useState('intermediate'),[active,setActive]=useState(false),[state,setState]=useState('idle'),[messages,setMessages]=useState([]),[draft,setDraft]=useState(''),[partial,setPartial]=useState(''),[error,setError]=useState(''),[camera,setCamera]=useState(false),[auto,setAuto]=useState(true),[micLevel,setMicLevel]=useState(0),[micReady,setMicReady]=useState(false),[seconds,setSeconds]=useState(0),[review,setReview]=useState(false);
  const session=useRef(false),status=useRef('idle'),history=useRef([]),capture=useRef(null),mic=useRef(null),micPending=useRef(null),voiceTimer=useRef(null),stream=useRef(null),video=useRef(null),abort=useRef(null),generation=useRef(0),turn=useRef(0),autoRef=useRef(true),scroll=useRef(null),speech=useRef(null),draftRef=useRef('');
  const setPhase=s=>{status.current=s;setState(s);};
  const supported=typeof window!=='undefined'&&Boolean(window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext));
  function stopRecognition(){const current=capture.current;capture.current=null;current?.cancel();setMicLevel(0);setPartial('');}
  function stopVoice(){clearTimeout(voiceTimer.current);turn.current++;speech.current=null;window.speechSynthesis?.cancel();}
  function stopCamera(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setCamera(false);}
  function clearSession(){session.current=false;generation.current++;stopRecognition();stopVoice();abort.current?.abort();abort.current=null;mic.current?.close();mic.current=null;micPending.current=null;setMicReady(false);stopCamera();}
  useEffect(()=>()=>{session.current=false;generation.current++;capture.current?.cancel();capture.current=null;clearTimeout(voiceTimer.current);abort.current?.abort();window.speechSynthesis?.cancel();mic.current?.close();mic.current=null;stream.current?.getTracks().forEach(t=>t.stop());},[]);
  useEffect(()=>{if(!active)return;const start=Date.now();const timer=setInterval(()=>setSeconds(Math.floor((Date.now()-start)/1000)),1000);return()=>clearInterval(timer);},[active]);
  useEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight;},[messages,partial,state]);
  function add(message){history.current=[...history.current,message];setMessages(history.current);}
  async function ensureMic(){
    if(mic.current?.stream.getAudioTracks()[0]?.readyState==='live')return true;
    if(micPending.current)return micPending.current;
    mic.current?.close();mic.current=null;
    const id=generation.current;
    const task=openCoachMic().then(device=>{
      if(id!==generation.current||!session.current){device.close();return false;}
      mic.current=device;setMicReady(true);return true;
    }).catch(e=>{
      if(id===generation.current&&session.current){setMicReady(false);setError(e.name==='NotAllowedError'?'Microphone access denied. Allow microphone access for this website, then press Speak.':e.name==='NotFoundError'?'No microphone found. Connect or select your microphone, then press Speak.':e.message||'Microphone unavailable. Press Speak to retry.');}
      return false;
    }).finally(()=>{if(micPending.current===task)micPending.current=null;});
    micPending.current=task;return task;
  }
  function speak(text){
    stopRecognition();stopVoice();
    if(!session.current)return;
    const token=turn.current;
    let finished=false;
    const finish=()=>{if(finished||!session.current||token!==turn.current)return;finished=true;clearTimeout(voiceTimer.current);speech.current=null;setPhase('ready');if(autoRef.current&&supported&&mic.current)listen();};
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){finish();return;}
    const u=new SpeechSynthesisUtterance(text);speech.current=u;u.lang='en-US';u.rate=level==='beginner'?.85:1;
    const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'));
    const local=voices.filter(v=>v.localService);const pool=local.length?local:voices;const voice=pool[coach==='Alex'?1:coach==='Priya'?2:0]||pool[0];if(voice)u.voice=voice;
    u.onstart=()=>{if(session.current&&token===turn.current){setPhase('speaking');clearTimeout(voiceTimer.current);voiceTimer.current=setTimeout(()=>{window.speechSynthesis.cancel();finish();},Math.max(15000,text.length*160));}};
    u.onend=finish;u.onerror=()=>{if(token!==turn.current||finished)return;setError('Voice playback failed. Read the reply or replay it.');finish();};
    setPhase('speaking');
    voiceTimer.current=setTimeout(()=>{if(token!==turn.current||finished)return;window.speechSynthesis.cancel();finish();},4000);
    try{window.speechSynthesis.speak(u);}catch{finish();}
  }
  function start(){
    clearSession();session.current=true;history.current=[];setMessages([]);setDraft('');draftRef.current='';setError('');setReview(false);setSeconds(0);setActive(true);setPhase('ready');
    const id=generation.current;
    if(autoRef.current&&supported)void ensureMic().then(ok=>{if(ok&&id===generation.current&&session.current&&autoRef.current&&status.current==='ready')listen();});
    const text='Hi, I’m '+coach+', your AI communication coach. '+greetings[mode];add({role:'assistant',content:text});speak(text);
  }
  function end(){clearSession();setActive(false);setPhase('idle');setReview(true);}
  async function submit(value){
    const text=String(value||'').trim().slice(0,1500);
    if(!session.current||!text||status.current==='thinking'||status.current==='transcribing')return;
    stopRecognition();stopVoice();setError('');setDraft('');draftRef.current='';add({role:'user',content:text});
    await reply();
  }
  async function reply(){
    if(!session.current||history.current.at(-1)?.role!=='user')return;
    stopRecognition();abort.current?.abort();const controller=new AbortController();abort.current=controller;const id=generation.current;setPhase('thinking');
    const timeout=setTimeout(()=>controller.abort(),30000);
    try{
      const data=await request('/api/live-coach/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,level,history:history.current.slice(-12).map(({role,content})=>({role,content}))}),signal:controller.signal});
      if(id!==generation.current||!session.current)return;
      if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('No reply received.');
      add({role:'assistant',content:data.reply,correction:data.correction,expression:data.expression});speak(data.reply);
    }catch(e){if(id!==generation.current||!session.current)return;setPhase('ready');setError(controller.signal.aborted?'The coach timed out. Retry the last message.':e.message||'The coach is unavailable.');}
    finally{clearTimeout(timeout);if(abort.current===controller)abort.current=null;}
  }
  async function transcribe(blob){
    const id=generation.current;const controller=new AbortController();abort.current=controller;setPhase('transcribing');
    const timeout=setTimeout(()=>controller.abort(),30000);
    try{
      const form=new FormData();form.append('audio',blob,'speech.'+(blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm'));
      const data=await request('/api/live-coach/transcribe',{method:'POST',body:form,signal:controller.signal});
      if(id!==generation.current||!session.current)return;
      setPhase('ready');
      if(!data.text?.trim()){setPartial('No clear speech detected. Try speaking again.');if(autoRef.current)listen();return;}
      if(abort.current===controller)abort.current=null;
      await submit(data.text);
    }catch(e){if(id!==generation.current||!session.current)return;setPhase('ready');setError(controller.signal.aborted?'Speech transcription timed out. Press Speak to retry.':e.message||'Speech transcription failed. Press Speak to retry.');}
    finally{clearTimeout(timeout);if(abort.current===controller)abort.current=null;}
  }
  function listen(){
    if(!session.current||!supported||!mic.current||capture.current||['thinking','transcribing'].includes(status.current))return;
    stopVoice();setError('');setPhase('listening');setPartial('Listening for your voice…');
    try{
      capture.current=captureCoachTurn(mic.current,{
        onLevel:(level,heard)=>{setMicLevel(Math.min(100,Math.round(level*500)));setPartial(heard?'Speech detected — keep talking':'Listening for your voice…');},
        onDone:blob=>{capture.current=null;setMicLevel(0);setPartial('');if(!session.current)return;setPhase('ready');if(blob)void transcribe(blob);else if(autoRef.current)listen();},
        onError:e=>{capture.current=null;setMicLevel(0);setPartial('');setPhase('ready');setError(e.message);}
      });
    }catch(e){setPhase('ready');setError(e.message||'Could not start microphone.');}
  }
  async function toggleMic(){
    if(status.current==='listening'){capture.current?.finish();return;}
    if(['thinking','transcribing'].includes(status.current))return;
    stopVoice();setPhase('ready');const id=generation.current;
    if(await ensureMic()&&session.current&&id===generation.current)listen();
  }
  async function toggleCamera(){if(camera){stopCamera();return;}const id=generation.current;try{const media=await navigator.mediaDevices.getUserMedia({video:true,audio:false});if(!session.current||id!==generation.current){media.getTracks().forEach(t=>t.stop());return;}stream.current?.getTracks().forEach(t=>t.stop());stream.current=media;if(video.current)video.current.srcObject=media;setCamera(true);}catch{if(id===generation.current)setError('Camera unavailable or permission denied. You can still practise by voice or text.');}}
  const last=messages.at(-1),corrections=messages.filter(m=>m.correction),words=messages.filter(m=>m.role==='user').reduce((n,m)=>n+m.content.split(/\s+/).filter(Boolean).length,0);
  return <section className="lc-page">
    <header className="lc-header"><div><small>COMMUNICATION STUDIO</small><h1>Live AI Coach</h1><p>Practise real conversations with an animated virtual coach.</p></div><span className="lc-tag"><span className={active?"lc-dot is-live":"lc-dot"}/>{active?"Session active":"Ready to practise"} <span aria-hidden="true">·</span> AI coach</span></header>
    <div className="lc-settings">
      <label>Coach<select value={coach} disabled={active} onChange={e=>setCoach(e.target.value)}>{Object.entries(coaches).map(([name,desc])=><option key={name} value={name}>{name} · {desc}</option>)}</select></label>
      <label>Practice<select value={mode} disabled={active} onChange={e=>setMode(e.target.value)}>{Object.entries(modes).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Level<select value={level} disabled={active} onChange={e=>setLevel(e.target.value)}>{['beginner','intermediate','advanced'].map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    <div className="lc-grid"><div className="lc-call"><div className="lc-panel-heading"><h2>Practice room</h2><span className="lc-clock" aria-label="Session duration">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span></div>
      <div className="lc-stage"><CoachAvatar state={state} coach={coach}/><div className="lc-status"><strong>{coach} · AI coach</strong><span role="status">{state==='ready'?'Your turn':state==='idle'?'Ready to practise':state==='transcribing'?'Understanding your speech':state==='listening'?'Listening to you':state}</span></div>
        <div className={'lc-self '+(camera?'':'off')}><video ref={video} autoPlay muted playsInline aria-label="Your local camera preview"/>{!camera&&<span>Camera off</span>}</div>
      </div>
      <div className="lc-controls">{!active?<button className="lc-primary" onClick={start}><Mic size={17}/> Start practice</button>:<>
        <button onClick={toggleMic} disabled={!supported||['thinking','transcribing'].includes(state)} aria-label={state==='listening'?'Finish speaking':'Speak'}>{state==='listening'?<MicOff size={18}/>:<Mic size={18}/>} {state==='listening'?'Done speaking':'Speak'}</button>
        <button onClick={toggleCamera}>{camera?<VideoOff size={18}/>:<Video size={18}/>} Camera</button>
        <button onClick={()=>{if(state==='speaking'){stopVoice();setPhase('ready');if(autoRef.current)listen();}else if(last?.role==='assistant')speak(last.content);}} disabled={['thinking','transcribing'].includes(state)||state==='listening'}><Volume2 size={18}/> {state==='speaking'?'Interrupt':'Replay'}</button>
        <button className="lc-end" onClick={end}><PhoneOff size={18}/> End</button>
      </>}</div>
      <label className="lc-auto"><input type="checkbox" checked={auto} disabled={!supported} onChange={e=>{autoRef.current=e.target.checked;setAuto(e.target.checked);if(!e.target.checked&&status.current==='listening'){stopRecognition();setPhase('ready');}else if(e.target.checked&&session.current&&status.current==='ready'){void toggleMic();}}}/> Hands-free conversation · speech clips sent to Groq for transcription</label>
      
      {active&&supported&&<div className="lc-mic-meter"><span>{state==='listening'?'Microphone listening':micReady?'Microphone connected':'Microphone not connected — press Speak'}</span><meter min={0} max={100} value={micLevel} aria-label="Microphone input level"/></div>}
      {!supported&&<p className="lc-note">Voice input is unavailable in this browser. Use typed replies or try Chrome or Edge.</p>}
    </div><div className="lc-dialog">
      <div className="lc-panel-heading"><h2>Conversation & feedback</h2><span className="lc-panel-meta">{messages.filter(m=>m.role==='user').length} responses</span></div><div className="lc-transcript" ref={scroll} role="log" aria-live="polite">
        {!messages.length&&<div className="lc-empty"><div className="lc-empty-icon"><Volume2 size={24}/></div><strong>Your conversation starts here</strong><p>Start a session to speak with your coach. Replies, useful expressions and corrections will appear here.</p></div>}
        {messages.map((m,i)=><article className={'lc-message '+m.role} key={i}><small>{m.role==='user'?'You':coach}</small><p>{m.content}</p>{m.correction&&<aside><strong>Improve</strong> {m.correction}</aside>}{m.expression&&<aside><strong>Try saying</strong> {m.expression}</aside>}</article>)}
        {partial&&<p className="lc-note">{partial}</p>}{['thinking','transcribing'].includes(state)&&<p className="lc-note">{state==='transcribing'?'Understanding your speech…':'Coach is thinking…'}</p>}
      </div>
      {error&&<div role="alert" className="lc-error">{error} {active&&last?.role==='user'&&!['thinking','transcribing'].includes(state)&&<button onClick={reply}>Retry</button>}</div>}
      <form className="lc-compose" onSubmit={e=>{e.preventDefault();void submit(draftRef.current);}}><input aria-label="Type your response" placeholder="Type your response…" maxLength={1500} value={draft} disabled={!active||['thinking','transcribing'].includes(state)} onChange={e=>{draftRef.current=e.target.value;setDraft(e.target.value);}}/><button aria-label="Send response" disabled={!active||!draft.trim()||['thinking','transcribing'].includes(state)}><Send size={18}/></button></form>
    </div></div>
    <details className="lc-privacy"><summary>Microphone & camera privacy</summary><p>Hands-free mode captures speech turns and sends them to Munnicato’s Groq transcription endpoint. Conversation text is sent to Groq for coaching. Camera preview stays on your device. No audio or video recordings are saved by this feature.</p></details>
    {review&&<section className="lc-summary"><h2>Session review</h2><p>{messages.filter(m=>m.role==='user').length} responses · {words} transcribed words · {corrections.length} suggested improvements</p>{corrections.map((m,i)=><p key={i}>{m.correction}</p>)}<p className="lc-note">These are transcript-based suggestions, not validated pronunciation or confidence scores.</p></section>}
  </section>;
}
