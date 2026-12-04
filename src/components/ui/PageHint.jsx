import React,{useEffect,useState,useRef,useId,createContext,useContext} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence,motion} from 'motion/react';
import {useStudioMotion} from '../motion/StudioMotionPolicy.jsx';
import {BookOpen,Headphones,Mic2,Lightbulb,ChevronLeft,ChevronRight,X,CheckCircle2,Pause,Play} from 'lucide-react';
import './PageHint.css';

export const QuickGuideContext=createContext({enabled:true,onSettings:null});
const icons=[BookOpen,Headphones,Mic2];
export default function PageHint({id,title,steps=[],enabled=true,autoOpen=true,placement='floating'}){
 const preference=useContext(QuickGuideContext);
 return enabled&&preference.enabled&&steps.length>0?<Guide key={id||title} id={id||title} title={title} steps={steps} autoOpen={autoOpen} placement={placement} onSettings={preference.onSettings}/>:null;
}
function Guide({id,title,steps,autoOpen,placement,onSettings}){
 const key='munnicato-guide-seen:'+id;
 const [open,setOpen]=useState(()=>{try{return autoOpen&&!sessionStorage.getItem(key)}catch{return autoOpen}});
 const [index,setIndex]=useState(0),[direction,setDirection]=useState(1);
 const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[pageVisible,setPageVisible]=useState(()=>typeof document==='undefined'||!document.hidden);
 const reduced=useStudioMotion().disabled,label=useId(),trigger=useRef(null),panel=useRef(null),touch=useRef(null);
 const slides=steps.map((s,i)=>typeof s==='string'?{title:'Step '+(i+1),description:s}:{title:s.title||'Step '+(i+1),description:s.description||s.text||s.label||''});
 const current=slides[index]||slides[0],Icon=icons[index%icons.length];
 function close(restore=false){setOpen(false);setHovered(false);setFocused(false);try{sessionStorage.setItem(key,'1')}catch{}if(restore)requestAnimationFrame(()=>trigger.current?.focus())}
 function move(next){if(next<0||next>=slides.length)return;setDirection(next>index?1:-1);setIndex(next)}
 useEffect(()=>{if(!open)return;const keydown=e=>{if(e.key==='Escape'&&!e.defaultPrevented){close(panel.current?.contains(document.activeElement));}};document.addEventListener('keydown',keydown);return()=>document.removeEventListener('keydown',keydown)},[open]);
 useEffect(()=>{const change=()=>setPageVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change)},[]);
 useEffect(()=>{
  if(!open||paused||hovered||focused||reduced||!pageVisible||slides.length<2)return;
  const timer=setTimeout(()=>{if(panel.current?.getClientRects().length&&getComputedStyle(panel.current).visibility!=='hidden'){setDirection(1);setIndex(i=>(i+1)%slides.length)}},4200);
  return()=>clearTimeout(timer);
 },[open,paused,hovered,focused,reduced,pageVisible,index,slides.length]);
 if(typeof document==='undefined')return null;
 const guide=<aside className={"muni-bottom-guide"+(placement==="inline"?" muni-guide-inline":"")} aria-label={title}>
 <AnimatePresence initial={false}>{open&&<motion.section ref={panel} className="muni-guide-card" onPointerEnter={e=>{if(e.pointerType==="mouse")setHovered(true)}} onPointerLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}} aria-labelledby={label} initial={reduced?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} exit={{opacity:reduced?1:0,y:reduced?0:3}} transition={{duration:reduced?0:.22}}>
 <header className="muni-guide-header"><Lightbulb size={16}/><strong id={label}>{title}</strong>{!reduced&&slides.length>1&&<button type="button" className="muni-guide-icon" aria-label={paused?"Resume automatic slides":"Pause automatic slides"} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>}<button type="button" className="muni-guide-icon" aria-label="Close guide" onClick={()=>close(true)}><X size={16}/></button></header>
 <div className="muni-guide-slide" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>40)move(index+(dx<0?1:-1))}}>
 <AnimatePresence initial={false} mode="wait" custom={direction}><motion.div key={index} custom={direction} variants={{enter:d=>({x:reduced?0:d*6,opacity:reduced?1:0}),show:{x:0,opacity:1},exit:d=>({x:reduced?0:-d*6,opacity:reduced?1:0})}} initial="enter" animate="show" exit="exit" transition={{duration:reduced?0:.16}} className="muni-guide-slide-inner" aria-live={paused||reduced||focused?"polite":"off"}><div className="muni-guide-illustration" aria-hidden="true"><Icon size={30} strokeWidth={1.5}/><span>{index+1}</span></div><strong>{current.title}</strong><p>{current.description}</p></motion.div></AnimatePresence></div>
 <div className="muni-guide-dots">{slides.map((_,i)=><button key={i} type="button" aria-label={'Go to step '+(i+1)} aria-current={i===index?'step':undefined} onClick={()=>move(i)}><span/></button>)}</div>
 <footer className="muni-guide-footer"><button type="button" className="btn btn-ghost btn-sm" onClick={()=>close(true)}>Skip</button><span>{index+1} / {slides.length}</span><button type="button" className="btn btn-outline btn-sm muni-guide-back" aria-label="Previous step" disabled={index===0} onClick={()=>move(index-1)}><ChevronLeft size={15}/></button><button type="button" className="btn btn-primary btn-sm" onClick={()=>index===slides.length-1?close(true):move(index+1)}>{index===slides.length-1?<>Got it <CheckCircle2 size={14}/></>:<>Next <ChevronRight size={14}/></>}</button></footer>
 </motion.section>}</AnimatePresence>
 <div className="muni-guide-trigger-row">{onSettings&&<button type="button" className="muni-guide-settings" aria-label="Turn off Quick guide in settings" title="Turn off Quick guide" onClick={()=>{close();onSettings()}}><X size={15}/><span>Turn off</span></button>}<button ref={trigger} type="button" className="btn btn-outline btn-sm muni-guide-trigger" aria-expanded={open} onClick={()=>{if(open)close();else{setIndex(0);setPaused(false);setHovered(false);setFocused(false);setOpen(true)}}}><Lightbulb size={15}/> Quick guide</button></div>
 </aside>;
 return placement==="inline"?guide:createPortal(guide,document.body);
}
