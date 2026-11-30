import React,{useEffect,useRef,useState} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {Check,Video,Mic,Volume2,MousePointer2,Pause,Play,RotateCcw} from 'lucide-react';
import '../styles/sidebar-preview.css';
function PreviewSample({sample,phase}){
 const {kind,kicker,headline,detail,example}=sample;
 return <div className={'sidebar-preview-sample preview-'+kind+' demo-phase-'+phase}>
  <span className="sidebar-preview-kicker">{kicker}</span>
  {kind==='video'?<div className="sidebar-preview-video"><Video size={22}/><strong>{headline}</strong></div>:
   kind==='wave'?<><strong>{headline}</strong><div className="sidebar-preview-wave"><Mic size={15}/>{[12,20,9,29,17,35,23,12,28,36,18,10,26,15,21,9].map((height,i)=><i key={i} style={{height}}/>)}</div></>:
   kind==='chart'?<><strong>{headline}</strong><div className="sidebar-preview-chart">{[22,36,28,46,39,58,49].map((height,i)=><i key={i} style={{height}}/>)}</div></>:
   kind==='grammar'?<><div className="sidebar-preview-before">{headline}</div><div className="sidebar-preview-correction"><Check size={14}/>{detail}</div></>:
   kind==='chat'?<><div className="sidebar-preview-bubble">{headline}</div><div className="sidebar-preview-reply">{detail}</div></>:
   <strong className="sidebar-preview-headline">{headline}{kind==='sound'&&<Volume2 size={16}/>}</strong>}
  {!['grammar','chat'].includes(kind)&&<div className="sidebar-preview-detail">{kind==='plan'&&<Check size={13}/>} {detail}</div>}
  <div className="sidebar-preview-example">{example}</div>
 </div>;
}

const actions={video:['Open session','Review recording','Inspect feedback'],wave:['Open audio','Play sample','Review delivery'],chart:['Open progress','Inspect trend','Review metrics'],grammar:['Read sentence','Reveal correction','Study rule'],chat:['Read prompt','Reveal response','Practice follow-up'],word:['Open example','Study meaning','Use in context'],sound:['Select sound','Observe pronunciation','Repeat example'],plan:['Open routine','Review task','Practice next step'],text:['Open exercise','Explore technique','Apply example']};
export default function InteractiveDemoPlayer({sample,controls=false,autoPlay=true}){
 const reduce=useReducedMotion(),root=useRef(null);
 const [phase,setPhase]=useState(0),[playing,setPlaying]=useState(autoPlay&&!reduce),[visible,setVisible]=useState(true);
 useEffect(()=>{setPlaying(autoPlay&&!reduce)},[reduce,autoPlay]);
 useEffect(()=>{const el=root.current;if(!el||typeof IntersectionObserver==='undefined')return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));observer.observe(el);return()=>observer.disconnect()},[]);
 useEffect(()=>{if(!playing||!visible)return;let timer;const schedule=()=>{clearInterval(timer);if(!document.hidden)timer=setInterval(()=>setPhase(p=>(p+1)%3),2200)};schedule();document.addEventListener('visibilitychange',schedule);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',schedule)}},[playing,visible]);
 const labels=actions[sample.kind]||actions.text;
 return <div ref={root} className="interactive-demo-player" data-demo-phase={phase} data-animation-paused={!playing||!visible?true:undefined}>
 <div className="interactive-demo-stage"><PreviewSample sample={sample} phase={phase}/>
 {!reduce&&visible&&playing&&<motion.span className="interactive-demo-cursor" initial={false} animate={{left:['19%','68%','44%'][phase],top:['25%','51%','77%'][phase]}} transition={{duration:playing?.55:0}} aria-hidden="true"><MousePointer2 size={20} fill="currentColor"/><motion.i key={phase} initial={{scale:.3,opacity:0}} animate={{scale:[.3,1.4],opacity:[.7,0]}} transition={{delay:playing?.55:0,duration:.45}}/></motion.span>}</div>
 <div className="interactive-demo-footer"><span>{phase+1}/3 · {labels[phase]}</span>{controls&&<div className="join"><button type="button" className="btn btn-ghost btn-xs join-item" aria-label={playing?'Pause demo':'Play demo'} onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={13}/>:<Play size={13}/>}</button><button type="button" className="btn btn-ghost btn-xs join-item" aria-label="Replay demo" onClick={()=>{setPhase(0);setPlaying(!reduce)}}><RotateCcw size={13}/></button><button type="button" className="btn btn-ghost btn-xs join-item" onClick={()=>setPhase(p=>(p+1)%3)}>Next</button></div>}</div></div>
}
