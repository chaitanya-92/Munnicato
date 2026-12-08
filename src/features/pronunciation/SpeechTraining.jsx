import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import {pronunciationRoute} from '../../config/workspaceSubroutes.js';
import React,{useEffect,useRef,useState} from 'react';
import {WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {CheckCircle2,Mic,Play,Pause,Repeat,Volume2,Square} from 'lucide-react';
import {Panel} from '../../components/ui/Panel.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import FormField from '../../components/ui/FormField.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import {AnimatedSegmentedControl} from '../../components/motion/PremiumMotion.jsx';
import {VideoControls} from '../../components/ui/VideoPlayer.jsx';
import useVoiceRecorder from '../../hooks/useVoiceRecorder.js';
import useDailyPractice from '../../hooks/useDailyPractice.js';
import useSampleVoice from './useSampleVoice.js';
import VoiceMonitor from './VoiceMonitor.jsx';
import {MINIMAL_PAIRS,TONGUE_TWISTERS,SHADOWING,RHYTHM,TRAINING_STAGES,stageMinutes} from '../../config/speechTraining.js';
import {clock} from '../../lib/format.js';
import '../../styles/speech-training.css';

const options=values=>values.map(value=>({value,label:value}));
const modules=[{value:'warmup',label:'Warm-up'},{value:'pairs',label:'Minimal pairs'},{value:'twisters',label:'Tongue twisters'},{value:'shadow',label:'Shadowing'},{value:'rhythm',label:'Stress & rhythm'},{value:'free',label:'Free speaking'},{value:'monitor',label:'Voice Lab'}];
function SampleControls({voice,text,repeat=false,disabled=false,onBeforePlay}){
 return <div className="training-actions"><FormField label="Speaking speed"><SelectControl size="small" label="Speaking speed" value={String(voice.rate)} onChange={v=>voice.setRate(Number(v))} options={[{value:'0.65',label:'Slow · 0.65×'},{value:'0.8',label:'Clear · 0.8×'},{value:'1',label:'Natural · 1×'}]} disabled={voice.playing||disabled}/></FormField><button className="btn btn-outline btn-sm" disabled={!voice.supported||disabled} onClick={()=>{if(voice.playing)voice.stop();else{onBeforePlay?.();voice.speak(text);}}}>{voice.playing?<Square size={15}/>:<Volume2 size={15}/>} {voice.playing?'Stop':'Listen'}</button>{repeat&&<button className="btn btn-outline btn-sm" disabled={!voice.supported||disabled||voice.playing} onClick={()=>{onBeforePlay?.();voice.speak(text,{repeat:3});}}><Repeat size={15}/> Repeat 3×</button>}<InlineError message={voice.error}/>{!voice.supported&&<p className="pron-muted">Browser speech playback is unavailable.</p>}</div>;
}
function PairPractice({voice}){
 const [sound,setSound]=useState(MINIMAL_PAIRS[0].sound),[index,setIndex]=useState(0),[target,setTarget]=useState(null),[answer,setAnswer]=useState(null);
 const rows=MINIMAL_PAIRS.filter(x=>x.sound===sound),item=rows[index%rows.length];
 function reset(){voice.stop();setTarget(null);setAnswer(null);}
 function listen(){const next=target??Math.floor(Math.random()*2);setTarget(next);setAnswer(null);voice.speak(item.words[next]);}
 return <Panel className="training-panel studio-fade"><SectionHeading title="Minimal pairs" description="Hear the contrast, identify the word and repeat both sounds."/>
 <FormField label="Sound contrast"><SelectControl label="Sound contrast" value={sound} options={options([...new Set(MINIMAL_PAIRS.map(x=>x.sound))])} onChange={value=>{reset();setSound(value);setIndex(0);}}/></FormField>
 <FavouriteButton kind="pronunciation" item={{...item,title:item.words.join(" / "),instruction:"Listen to the contrast and repeat both words."}}/><div className="training-pair">{item.words.map(word=><button key={word} className="btn btn-outline" disabled={!voice.supported||target!==null&&answer===null} onClick={()=>voice.speak(word)}><Volume2 size={16}/> {word}</button>)}</div>
 <p>First listen to both words. Then test which one you hear.</p>
 <button className="btn btn-primary btn-sm" disabled={!voice.supported||voice.playing} onClick={listen}>{target===null?'Play mystery word':'Replay mystery word'}</button>
 <div className="training-actions">{item.words.map((word,i)=><button key={word} className="btn btn-outline btn-sm" disabled={target===null||answer!==null||voice.playing} onClick={()=>setAnswer(i)}>{word}</button>)}</div>
 {answer!==null&&<p role="status">{answer===target?'Correct!':'The reference word was '+item.words[target]+'.'} Repeat the pair slowly.</p>}
 <div className="training-actions"><button className="btn btn-outline btn-sm" onClick={()=>{reset();setIndex((index+1)%rows.length);}}>Next pair</button><span className="pron-muted">{index+1} / {rows.length} · {MINIMAL_PAIRS.length} pairs</span></div><InlineError message={voice.error}/><p className="pron-muted">Listening quiz only; it does not grade your own pronunciation. Browser voices may vary by accent.</p></Panel>;
}
function RepeatRecording({voice,recorder}){
 const mediaRef=useRef(null);
 const busy=['starting','recording','processing'].includes(recorder.phase);
 return <div className="training-record"><SectionHeading title="Compare your own voice" description="Record a short local sample and listen back. This sample is discarded when you leave the exercise."/>
 {recorder.phase==='review'&&recorder.previewUrl?<><audio ref={mediaRef} src={recorder.previewUrl} preload="metadata" onPlay={()=>voice.stop()}/><VideoControls mediaRef={mediaRef} sourceKey={recorder.previewUrl} durationHint={recorder.elapsed} showFullscreen={false} mediaKind="audio"/><button className="btn btn-outline btn-sm" onClick={recorder.reset}>Record again</button></>:<div className="training-actions">{recorder.phase==='recording'?<button className="btn btn-outline btn-sm" onClick={recorder.stop}><Square size={15}/> Stop · {clock(recorder.elapsed)}</button>:<AsyncButton className="btn btn-primary btn-sm" icon={Mic} pending={busy} pendingLabel="Preparing recording…" onClick={()=>{voice.stop();recorder.start();}}>Record my voice</AsyncButton>}</div>}<InlineError message={recorder.error}/></div>;
}
function PhrasePractice({module,voice,onPracticeMedia}){
 const rows=module==='twisters'?TONGUE_TWISTERS:module==='rhythm'?RHYTHM:SHADOWING;
 const [filter,setFilter]=useState('all'),[sound,setSound]=useState('all'),[index,setIndex]=useState(0);
 const recorder=useVoiceRecorder();
 const rowsFiltered=rows.filter(x=>(filter==='all'||(x.level||x.type)===filter)&&(sound==='all'||x.sound===sound));
 const item=rowsFiltered[index%rowsFiltered.length];
 const busy=['starting','recording','processing'].includes(recorder.phase);
 function reset(){voice.stop();recorder.reset();setIndex(0);}
 useEffect(()=>{return()=>voice.stop();},[]);
 return <Panel className="training-panel studio-fade"><SectionHeading title={module==='twisters'?'Tongue twister academy':module==='rhythm'?'Stress, rhythm & connected speech':'Shadowing practice'} description={module==='twisters'?'Start slowly and increase speed only when the words are clear.':module==='rhythm'?'Experiment with prominence, linking and natural melody.':'Listen to a reference sentence, imitate its rhythm, then compare your own recording.'}/>
 <div className="training-filters"><FormField label={module==='rhythm'?'Skill':'Difficulty'}><SelectControl label={module==='rhythm'?'Skill':'Difficulty'} value={filter} disabled={busy} options={options(['all',...new Set(rows.map(x=>x.level||x.type))]).map(x=>x.value==='all'?{...x,label:'All'}:x)} onChange={value=>{reset();setFilter(value);}}/></FormField>{module==='twisters'&&<FormField label="Target sound"><SelectControl label="Target sound" value={sound} disabled={busy} options={options(['all',...new Set(rows.map(x=>x.sound))]).map(x=>x.value==='all'?{...x,label:'All sounds'}:x)} onChange={value=>{reset();setSound(value);}}/></FormField>}</div>
 {item?<><div className="training-phrase"><small>{item.sound||item.type||item.level}</small><FavouriteHeading kind="pronunciation" item={item} title={item.text} as="h3"/>{item.sample&&<p>{item.sample}</p>}{item.cue&&<p>{item.cue}</p>}</div><SampleControls voice={voice} text={item.sample||item.text} repeat disabled={busy} onBeforePlay={()=>document.querySelectorAll('.training-record audio').forEach(el=>el.pause())}/><RepeatRecording voice={voice} recorder={recorder}/><div className="training-actions"><button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>{voice.stop();recorder.reset();setIndex((index+1)%rowsFiltered.length);}}>Next exercise</button><span className="pron-muted">{index+1} / {rowsFiltered.length}</span><button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>{voice.stop();onPracticeMedia({mode:'reading',label:'Speech training',prompt:item.sample||item.text},'audio');}}>Open Voice Recorder</button></div></>:<p>No exercises match these filters.</p>}</Panel>;
}
function Routine({plan,onModule,module}){
 const completed=plan.progress.trainingStages||[],[stage,setStage]=useState(null),[remaining,setRemaining]=useState(0),[running,setRunning]=useState(false);
 const deadline=useRef(0);
 useEffect(()=>{if(!running)return;const tick=()=>{const left=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));setRemaining(left);if(left===0)setRunning(false);};const timer=setInterval(tick,200);return()=>clearInterval(timer);},[running]);
 useEffect(()=>{if(!running)return;const pause=()=>{if(document.hidden){setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));setRunning(false);}};document.addEventListener('visibilitychange',pause);return()=>document.removeEventListener('visibilitychange',pause);},[running]);
 useEffect(()=>{if(running&&stage!==module){setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));setRunning(false);}},[module,stage,running]);
 useEffect(()=>{setStage(null);setRemaining(0);setRunning(false);},[plan.date]);
 const item=TRAINING_STAGES.find(x=>x.id===stage),minutes=completed.reduce((n,id)=>n+stageMinutes(id),0);
 function select(next){setRunning(false);setStage(next.id);setRemaining(next.seconds);onModule(next.module);}
 function toggle(){if(running){setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));setRunning(false);}else{if(item&&module!==item.module)onModule(item.module);deadline.current=Date.now()+remaining*1000;setRunning(true);}}
 async function finish(){if(!item||remaining!==0||running)return;const ok=await plan.completeTrainingStage(item.id);if(ok){setStage(null);setRemaining(0);}}
 return <Panel className="training-panel"><div className="muni-workspace-tab-row"><SectionHeading title="Today's 10-minute routine" description="Select a stage, start its timer and confirm completion to log minutes to Daily Practice."/><WorkspaceCount label="minutes today" value={minutes+" / 10"}/></div>
 <div className="training-stages">{TRAINING_STAGES.map(x=><button key={x.id} className={'btn btn-outline btn-sm '+(stage===x.id?'btn-primary':'')} aria-pressed={stage===x.id} disabled={plan.saving||running} onClick={()=>select(x)}>{completed.includes(x.id)?<CheckCircle2 size={15}/>:null}{x.label} · {stageMinutes(x.id)}m</button>)}</div>
 {item&&<div className="training-actions"><strong className="training-clock">{clock(remaining)}</strong>{remaining>0?<button className="btn btn-primary btn-sm" onClick={toggle}>{running?<Pause size={15}/>:<Play size={15}/>} {running?'Pause timer':'Start timer'}</button>:completed.includes(item.id)?<span>Already logged today.</span>:<AsyncButton className="btn btn-primary btn-sm" pending={plan.saving} pendingLabel="Saving…" disabled={plan.loading||!plan.connected} onClick={finish}>Log completed stage</AsyncButton>}</div>}
 <InlineError message={plan.error} onRetry={plan.retry}/><p className="pron-muted">Completion is self-confirmed. A stage counts once per day; repeat freely without double-counting. Timers pause when the tab is hidden.</p></Panel>;
}
export default function SpeechTraining({connected,onPracticeMedia,routeSelection,onRouteChange}){
 const [localModule,setModule]=useState('warmup'),voice=useSampleVoice(),plan=useDailyPractice(connected);
 const module=routeSelection?routeSelection.module||'warmup':localModule;
 useEffect(()=>{voice.stop();},[module]);
 const change=next=>{voice.stop();if(onRouteChange)onRouteChange(pronunciationRoute('training','learn',next));else setModule(next);};
 return <div className="speech-training"><AnimatedSegmentedControl ariaLabel="Speech exercises" value={module} onChange={change} items={modules} className="training-tabs"/><Routine plan={{...plan,connected}} module={module} onModule={change}/>
 {module==='pairs'?<PairPractice voice={voice}/>:['twisters','shadow','rhythm'].includes(module)?<PhrasePractice key={module} module={module} voice={voice} onPracticeMedia={onPracticeMedia}/>:module==='monitor'?<VoiceMonitor/>:<Panel key={module} className="training-panel studio-fade"><SectionHeading title={module==='warmup'?'Gentle mouth warm-up':'Free speaking transfer'} description={module==='warmup'?'Relax the jaw and shoulders. Use gentle, comfortable movements.':'Use what you practiced in natural speech.'}/>{module==='warmup'?<><p>Gently open and close your jaw, alternate relaxed lips and a smile, then hum briefly. Repeat “ma, mee, moo” slowly without forcing the voice.</p><SampleControls voice={voice} text="Ma, mee, moo. Pa, ta, ka." repeat/></>:<><p>Describe one thing you learned today in your own words. Pause between ideas, emphasize important words and use a comfortable speaking level.</p><button className="btn btn-primary btn-sm" onClick={()=>{voice.stop();onPracticeMedia({mode:'free',label:'Speech training transfer',prompt:'Describe one thing you learned today. Focus on clear articulation, comfortable projection and natural pauses.'},'audio');}}>Practice in Voice Recorder</button></>}</Panel>}
 <p className="pron-muted">Reference speech is browser-generated and may use a browser voice service. Local comparison recordings and microphone measurements are not stored or sent to AI. Dedicated phoneme-level assessment is not included.</p></div>;
}
