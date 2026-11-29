import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {ArrowUpRight,Check,Video,Mic,BookOpen,Volume2} from 'lucide-react';
import {navigationItem} from '../config/navigation.js';
import {NAVIGATION_PREVIEWS,PREVIEW_DELAY,previewPosition,hasNavigationPreview} from '../config/navigationPreviews.js';
import {CONTENT_EASE,PREMIUM_SPRING} from './motion/PremiumMotion.jsx';
import '../styles/sidebar-preview.css';

function PreviewSample({sample}){
 const {kind,kicker,headline,detail,example}=sample;
 return <div className={'sidebar-preview-sample preview-'+kind}>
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
export default function SidebarHoverPreview({navRef,view,collapsed,query,groupFilter,openNodes}){
 const [preview,setPreview]=useState(null);
 const current=useRef(null),candidate=useRef(null),timer=useRef(0),hideTimer=useRef(0);
 const reduce=useReducedMotion();
 function clear(){clearTimeout(timer.current);clearTimeout(hideTimer.current);candidate.current=null;current.current=null;setPreview(null);}
 useLayoutEffect(()=>{clear();},[view,collapsed,query,groupFilter,openNodes]);
 useEffect(()=>{
  const nav=navRef.current;if(!nav)return;
  const sidebar=nav.closest('#desktop-workspace-navigation');if(!sidebar)return;
  const hoverMedia=window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const root=document.getElementById('root');
  const eligible=()=>!root?.inert&&sidebar.getClientRects().length>0&&!document.hidden;
  const buttonFor=node=>node instanceof Element?node.closest('.sidebar-nav-item[data-preview-id]'):null;
  function start(button,keyboard=false){
   if(!button||!nav.contains(button)||!eligible()||(!keyboard&&!hoverMedia.matches))return;
   const id=button.dataset.previewId;if(!hasNavigationPreview(id)){clear();return;}
   clearTimeout(hideTimer.current);
   if(candidate.current===button)return;
   clearTimeout(timer.current);candidate.current=button;
   const reveal=()=>{
    if(candidate.current!==button||!button.isConnected||!eligible())return;
    const r=button.getBoundingClientRect(),area=nav.getBoundingClientRect();
    if(r.bottom<=area.top||r.top>=area.bottom||r.width===0){clear();return;}
    const position=previewPosition(r,sidebar.getBoundingClientRect(),{width:window.innerWidth,height:window.innerHeight});
    if(!position){clear();return;}
    const next={id,...position};current.current=next;setPreview(next);
   };
   if(current.current)reveal();else timer.current=setTimeout(reveal,PREVIEW_DELAY);
  }
  function leave(button){
   if(candidate.current!==button)return;
   clearTimeout(timer.current);candidate.current=null;
   clearTimeout(hideTimer.current);hideTimer.current=setTimeout(clear,90);
  }
  function over(e){if(e.pointerType==='touch')return;const button=buttonFor(e.target);if(button&&button!==buttonFor(e.relatedTarget))start(button);}
  function out(e){if(e.pointerType==='touch')return;const button=buttonFor(e.target);if(button&&button!==buttonFor(e.relatedTarget))leave(button);}
  function focus(e){const button=buttonFor(e.target);if(button?.matches(':focus-visible'))start(button,true);}
  function blur(e){const button=buttonFor(e.target);if(button)leave(button);}
  function key(e){if(e.key==='Escape')clear();}
  const events=[['pointerover',over],['pointerout',out],['pointerleave',clear],['pointerdown',clear],['focusin',focus],['focusout',blur],['scroll',clear]];
  events.forEach(([name,fn])=>nav.addEventListener(name,fn));
  window.addEventListener('resize',clear);window.addEventListener('blur',clear);document.addEventListener('keydown',key);document.addEventListener('visibilitychange',clear);
  const observer=root?new MutationObserver(()=>{if(root.inert)clear();}):null;
  observer?.observe(root,{attributes:true,attributeFilter:['inert']});
  return()=>{events.forEach(([name,fn])=>nav.removeEventListener(name,fn));window.removeEventListener('resize',clear);window.removeEventListener('blur',clear);document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',clear);observer?.disconnect();clearTimeout(timer.current);clearTimeout(hideTimer.current);candidate.current=null;current.current=null;};
 },[navRef]);
 const sample=preview?NAVIGATION_PREVIEWS[preview.id]:null,item=preview?navigationItem(preview.id):null;
 const Icon=item?.icon||BookOpen;
 return createPortal(<AnimatePresence>{preview&&sample&&item&&<motion.aside key="sidebar-feature-preview" aria-hidden="true" data-preview-for={preview.id} className="sidebar-feature-preview"
  initial={{opacity:0,scale:reduce?1:.97,x:preview.x,y:preview.y}}
  animate={{opacity:1,scale:1,x:preview.x,y:preview.y,width:preview.width,height:preview.height}}
  exit={{opacity:0,scale:reduce?1:.98}}
  transition={reduce?{duration:0}:{...PREMIUM_SPRING,opacity:{duration:.14},scale:{duration:.16}}}
  style={{width:preview.width,height:preview.height}}>
  <motion.div key={preview.id} className="sidebar-preview-content" initial={reduce?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} transition={reduce?{duration:0}:CONTENT_EASE}>
   <PreviewSample sample={sample}/>
   <div className="sidebar-preview-heading"><Icon size={16}/><strong>{item.label}</strong><ArrowUpRight size={14}/></div>
   <p>{sample.description}</p><small className="sidebar-preview-caption">Feature preview · Example only</small>
  </motion.div>
 </motion.aside>}</AnimatePresence>,document.body);
}
