import React,{useEffect,useRef,useState} from 'react';
import {Mic,MicOff,Video,VideoOff,PhoneOff,Send,Volume2,MessageCircle,ShieldCheck,CheckCircle2,AudioLines} from 'lucide-react';
import {WorkspacePage,WorkspacePageHeader,WorkspaceGrid,WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {Panel,PanelRow,PanelLabel} from '../../components/ui/Panel.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import FormField from '../../components/ui/FormField.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import ConsentField from '../../components/ui/ConsentField.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import {WorkspaceEntrance,WorkspaceProgress} from '../../components/motion/PremiumMotion.jsx';
import {request} from '../../lib/api.js';
import CoachAvatar from './CoachAvatar.jsx';
import {openCoachMic,captureCoachTurn} from './microphone.js';
import {createGeminiSession,geminiSupported} from './gemini-session.js';
import './live-coach.css';

const coaches={Emma:'Fluency coach',Priya:'Interview and workplace coach',Alex:'Public speaking coach'};
const modes={casual:'Everyday conversation',interview:'Job interview',professional:'Workplace communication',storytelling:'Storytelling',debate:'Debate',presentation:'Presentation Q&A'};
const greetings={casual:'What is something interesting that happened to you recently?',interview:'Tell me a little about yourself and the role you are preparing for.',professional:'Imagine we are meeting a new client. How would you introduce yourself?',storytelling:'Tell me about a memorable experience. What happened?',debate:'Should technology make our lives easier or more challenging? What do you think?',presentation:'What topic would you like to present today?'};
export default function LiveCoach(){
  const [coach,setCoach]=useState('Emma'),[mode,setMode]=useState('casual'),[level,setLevel]=useState('intermediate'),[active,setActive]=useState(false),[state,setState]=useState('idle'),[messages,setMessages]=useState([]),[draft,setDraft]=useState(''),[partial,setPartial]=useState(''),[error,setError]=useState(''),[camera,setCamera]=useState(false),[auto,setAuto]=useState(true),[micLevel,setMicLevel]=useState(0),[micReady,setMicReady]=useState(false),[seconds,setSeconds]=useState(0),[review,setReview]=useState(false);
  const [engine,setEngine]=useState('groq'),[providers,setProviders]=useState(null),[geminiMuted,setGeminiMuted]=useState(false);
  const gemini=useRef(null),providerChosen=useRef(false),session=useRef(false),status=useRef('idle'),history=useRef([]),capture=useRef(null),mic=useRef(null),micPending=useRef(null),voiceTimer=useRef(null),stream=useRef(null),video=useRef(null),abort=useRef(null),generation=useRef(0),turn=useRef(0),autoRef=useRef(true),scroll=useRef(null),speech=useRef(null),draftRef=useRef('');
  const setPhase=s=>{status.current=s;setState(s);};
  const native=engine==='gemini';
  const supported=native?geminiSupported():typeof window!=='undefined'&&Boolean(window.MediaRecorder&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext));
  useEffect(()=>{let alive=true;const controller=new AbortController();request('/api/live-coach/providers',{signal:controller.signal}).then(data=>{if(!alive)return;setProviders(data);if(data.gemini&&geminiSupported()&&!providerChosen.current&&!session.current)setEngine('gemini');}).catch(()=>{if(alive)setProviders({gemini:false,groq:true});});return()=>{alive=false;controller.abort();};},[]);
  function stopRecognition(){const current=capture.current;capture.current=null;current?.cancel();setMicLevel(0);setPartial('');}
  function stopVoice(){clearTimeout(voiceTimer.current);turn.current++;speech.current=null;window.speechSynthesis?.cancel();}
  function stopCamera(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setCamera(false);}
  function clearSession(){session.current=false;generation.current++;gemini.current?.close();gemini.current=null;stopRecognition();stopVoice();abort.current?.abort();abort.current=null;mic.current?.close();mic.current=null;micPending.current=null;setMicReady(false);stopCamera();}
  useEffect(()=>()=>{session.current=false;generation.current++;gemini.current?.close();gemini.current=null;capture.current?.cancel();capture.current=null;clearTimeout(voiceTimer.current);abort.current?.abort();window.speechSynthesis?.cancel();mic.current?.close();mic.current=null;stream.current?.getTracks().forEach(t=>t.stop());},[]);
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
    if(native){
      if(!providers?.gemini){end();setError('Gemini Live is not configured. Add a Gemini API key in the server environment or select Groq.');return;}
      setGeminiMuted(!autoRef.current);setPhase('connecting');
      const valid=()=>session.current&&generation.current===id;
      try{
        gemini.current=createGeminiSession({coach,mode,level,muted:!autoRef.current,
          onPhase:phase=>{if(valid())setPhase(phase);},
          onLevel:value=>{if(valid())setMicLevel(value);},
          onMic:ready=>{if(valid()){setMicReady(ready);setGeminiMuted(!ready);}},
          onText:(role,content)=>{if(valid())add({role,content});},
          onPartial:text=>{if(valid())setPartial(text);},
          onError:message=>{if(valid())setError(message);},
          onEnd:message=>{if(valid()){end();setError(message);}}
        });
      }catch(e){end();setError(e.message||'Gemini Live is unavailable.');}
      return;
    }
    if(autoRef.current&&supported)void ensureMic().then(ok=>{if(ok&&id===generation.current&&session.current&&autoRef.current&&status.current==='ready')listen();});
    const text='Hi, I’m '+coach+', your AI communication coach. '+greetings[mode];add({role:'assistant',content:text});speak(text);
  }
  function end(){clearSession();setActive(false);setPhase('idle');setReview(true);}
  async function submit(value){
    const text=String(value||'').trim().slice(0,1500);
    if(!session.current||!text||status.current==='connecting')return;
    if(native){
      if(gemini.current?.sendText(text)){setDraft('');draftRef.current='';setError('');}
      return;
    }
    if(status.current==='thinking'||status.current==='transcribing')return;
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
    if(native){if(!gemini.current)return;const next=!geminiMuted;setGeminiMuted(next);gemini.current.setMuted(next);return;}
    if(status.current==='listening'){capture.current?.finish();return;}
    if(['thinking','transcribing'].includes(status.current))return;
    stopVoice();setPhase('ready');const id=generation.current;
    if(await ensureMic()&&session.current&&id===generation.current)listen();
  }
  async function toggleCamera(){if(camera){stopCamera();return;}const id=generation.current;try{const media=await navigator.mediaDevices.getUserMedia({video:true,audio:false});if(!session.current||id!==generation.current){media.getTracks().forEach(t=>t.stop());return;}stream.current?.getTracks().forEach(t=>t.stop());stream.current=media;if(video.current)video.current.srcObject=media;setCamera(true);}catch{if(id===generation.current)setError('Camera unavailable or permission denied. You can still practise by voice or text.');}}
  const last=messages.at(-1),corrections=messages.filter(m=>m.correction),responses=messages.filter(m=>m.role==='user'),words=responses.reduce((n,m)=>n+m.content.split(/\s+/).filter(Boolean).length,0);
  const pending=state==='connecting'||(!native&&['thinking','transcribing'].includes(state));
  const phaseLabel={connecting:'Connecting to Gemini',idle:'Ready to practise',ready:'Your turn',listening:'Listening to you',transcribing:'Understanding your speech',thinking:'Preparing a reply',speaking:'Coach speaking'}[state]||state;
  const micLabel=native?(geminiMuted?'Microphone muted':micReady?'Microphone live':'Connecting microphone'):state==='listening'?'Microphone listening':micReady?'Microphone connected':'Microphone not connected';
  const handsFree=checked=>{autoRef.current=checked;setAuto(checked);if(native){setGeminiMuted(!checked);gemini.current?.setMuted(!checked);return;}if(!checked&&status.current==='listening'){stopRecognition();setPhase('ready');}else if(checked&&session.current&&status.current==='ready'){void toggleMic();}};
  return <WorkspacePage className="lc-page">
    <WorkspacePageHeader title="Live AI Coach" description="Practise natural conversations and improve with personalized feedback." className="lc-header" actions={<span className="lc-tag"><span className={active?'lc-dot is-live':'lc-dot'}/>{active?'Session active':'Ready to practise'} · {native?'Gemini Live':'Groq'}</span>}/>
    <Panel className="lc-settings lc-provider-settings" aria-label="Session settings">
      <FormField label="AI engine"><SelectControl label="AI engine" size="small" value={engine} disabled={active} onChange={value=>{providerChosen.current=true;setEngine(value);setError('');}} options={[{value:'gemini',label:providers?.gemini?'Gemini Live · native voice':'Gemini Live · setup required'},{value:'groq',label:'Groq · turn-based voice'}]}/></FormField>
      <FormField label="Coach"><SelectControl label="Coach" size="small" value={coach} disabled={active} onChange={setCoach} options={Object.entries(coaches).map(([value,label])=>({value,label:value+' · '+label}))}/></FormField>
      <FormField label="Practice"><SelectControl label="Practice" size="small" value={mode} disabled={active} onChange={setMode} options={Object.entries(modes).map(([value,label])=>({value,label}))}/></FormField>
      <FormField label="Level"><SelectControl label="Level" size="small" value={level} disabled={active} onChange={setLevel} options={['beginner','intermediate','advanced'].map(value=>({value,label:value[0].toUpperCase()+value.slice(1)}))}/></FormField>
    </Panel>
    <WorkspaceGrid className="lc-grid">
      <Panel as="section" className="lc-call" aria-label="Practice room">
        <PanelRow part="header" inset={false} className="lc-panel-heading"><h2><PanelLabel icon={Video}>Practice room</PanelLabel></h2><span className="lc-clock" aria-label="Session duration">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span></PanelRow>
        <div className="lc-stage" data-phase={state}>
          <CoachAvatar state={state} coach={coach}/>
          <div className="lc-status"><strong>{coach} · AI coach</strong><span role="status"><span className={'lc-dot '+(active?'is-live':'')}/>{phaseLabel}</span></div>
          <div className={'lc-self '+(camera?'':'off')}><video ref={video} autoPlay muted playsInline aria-label="Your local camera preview"/>{!camera&&<span><VideoOff size={17} aria-hidden="true"/>Camera off</span>}</div>
        </div>
        <div className="muni-action-group lc-controls" role="group" aria-label="Call controls">
          {!active?<AsyncButton className="btn btn-primary btn-sm lc-primary" onClick={start} disabled={native&&!providers?.gemini} icon={Mic}>Start practice</AsyncButton>:<>
            <AsyncButton className={'btn btn-sm '+((native?!geminiMuted:state==='listening')?'btn-primary':'btn-outline')} onClick={toggleMic} disabled={!supported||pending} aria-label={native?(geminiMuted?'Unmute microphone':'Mute microphone'):(state==='listening'?'Finish speaking':'Speak')} icon={(native?!geminiMuted:state==='listening')?MicOff:Mic}>{native?(geminiMuted?'Unmute':'Mute'):(state==='listening'?'Done speaking':'Speak')}</AsyncButton>
            <AsyncButton className="btn btn-outline btn-sm" onClick={toggleCamera} icon={camera?VideoOff:Video} aria-pressed={camera}>Camera</AsyncButton>
            {!native&&<AsyncButton className="btn btn-outline btn-sm" onClick={()=>{if(state==='speaking'){stopVoice();setPhase('ready');if(autoRef.current)listen();}else if(last?.role==='assistant')speak(last.content);}} disabled={pending||state==='listening'||(state!=='speaking'&&last?.role!=='assistant')} icon={Volume2}>{state==='speaking'?'Interrupt':'Replay'}</AsyncButton>}
            <AsyncButton className="btn btn-error btn-sm lc-end" onClick={end} icon={PhoneOff}>End</AsyncButton>
          </>}
        </div>
        <ConsentField checked={native&&active?!geminiMuted:auto} disabled={!supported} onChange={handsFree} className="lc-auto" title="Hands-free conversation" description={native?"Microphone audio streams directly to Google Gemini. Speak naturally, including to interrupt.":"Speech clips are sent to Groq for transcription."}/>
        {active&&supported&&<div className="lc-mic-meter"><PanelLabel icon={AudioLines}>{micLabel}</PanelLabel><WorkspaceProgress value={micLevel} label="Microphone input level"/></div>}
        {!supported&&<p className="lc-note">Voice input is unavailable in this browser. Use typed replies or try Chrome or Edge.</p>}
      </Panel>
      <Panel as="section" className="lc-dialog" aria-label="Conversation and feedback">
        <PanelRow part="header" inset={false} className="lc-panel-heading"><h2><PanelLabel icon={MessageCircle}>Conversation &amp; feedback</PanelLabel></h2><WorkspaceCount label="responses" value={responses.length}/></PanelRow>
        <div className="lc-transcript muni-layout-scroll" ref={scroll} role="log" aria-live="polite">
          {!messages.length&&<EmptyState className="lc-empty" icon={MessageCircle} title="Your conversation starts here" description="Start a session to speak with your coach. Replies, useful expressions and corrections will appear here."/>}
          {messages.map((m,i)=><WorkspaceEntrance mode="feedback" className={'lc-message '+m.role} key={i}><small>{m.role==='user'?'You':coach}</small><p>{m.content}</p>{m.correction&&<aside><strong>Improve</strong> {m.correction}</aside>}{m.expression&&<aside><strong>Try saying</strong> {m.expression}</aside>}</WorkspaceEntrance>)}
          {partial&&<p className="lc-note">{partial}</p>}
          {(pending||native&&state==='thinking')&&<div className="lc-pending" role="status"><span className="loading loading-spinner loading-xs" aria-hidden="true"/>{state==='connecting'?'Connecting to Gemini…':state==='transcribing'?'Understanding your speech…':'Coach is thinking…'}</div>}
        </div>
        <InlineError message={error} className="muni-inline-error lc-error" onRetry={!native&&active&&last?.role==='user'&&!pending?reply:undefined}/>
        <form className="lc-compose" onSubmit={e=>{e.preventDefault();void submit(draftRef.current);}}><input className="input input-bordered input-sm" aria-label="Type your response" placeholder="Type your response…" maxLength={1500} value={draft} disabled={!active||pending} onChange={e=>{draftRef.current=e.target.value;setDraft(e.target.value);}}/><AsyncButton type="submit" className="btn btn-primary btn-sm btn-square" aria-label="Send response" disabled={!active||!draft.trim()||pending} icon={Send}/></form>
      </Panel>
    </WorkspaceGrid>
    <details className="lc-privacy"><summary><ShieldCheck size={14} aria-hidden="true"/> Microphone &amp; camera privacy</summary><p>Gemini Live streams microphone audio and text to Google for native audio responses and transcripts. Groq mode sends short speech clips and conversation text to Groq. Camera preview stays on your device. Munnicato does not save audio or video recordings from these sessions. Provider limits and data-use terms apply.</p></details>
    {native&&!providers?.gemini&&<p className="lc-note">Gemini needs a server-side API key. Choose Groq for now, or configure Gemini in the hosting dashboard.</p>}
    {review&&<WorkspaceEntrance mode="feedback"><Panel as="section" className="lc-summary"><SectionHeading title="Session review" description={native?'Review the transcript and the spoken guidance from your coach.':'Reflect on your practice and apply one improvement next time.'}/><div className="lc-summary-counts"><WorkspaceCount value={responses.length} label="responses"/><WorkspaceCount value={words} label="words"/>{!native&&<WorkspaceCount value={corrections.length} label="improvements"/>}</div>{corrections.map((m,i)=><div className="lc-review-item" key={i}><CheckCircle2 size={15} aria-hidden="true"/><p>{m.correction}</p></div>)}<p className="lc-note">These are transcript-based suggestions, not validated pronunciation or confidence scores.</p></Panel></WorkspaceEntrance>}
  </WorkspacePage>;
}
