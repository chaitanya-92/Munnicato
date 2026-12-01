import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {ArrowUpRight,BookOpen} from 'lucide-react';
import {navigationItem} from '../config/navigation.js';
import {NAVIGATION_PREVIEWS,PREVIEW_DELAY,previewPosition,hasNavigationPreview} from '../config/navigationPreviews.js';
const POSITION_SPRING={type:'spring',stiffness:320,damping:34,mass:0.85};
const REVEAL_EASE=[0.22,1,0.36,1];
import InteractiveDemoPlayer from './InteractiveDemoPlayer.jsx';
import '../styles/sidebar-preview.css';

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
   const id=button.dataset.previewId;if(!hasNavigationPreview(id)){clearTimeout(timer.current);candidate.current=null;clearTimeout(hideTimer.current);hideTimer.current=setTimeout(clear,150);return;}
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
   timer.current=setTimeout(reveal,current.current?65:PREVIEW_DELAY);
  }
  function leave(button){
   if(candidate.current!==button)return;
   clearTimeout(timer.current);candidate.current=null;
   clearTimeout(hideTimer.current);hideTimer.current=setTimeout(clear,160);
  }
  function over(e){if(e.pointerType==='touch')return;const button=buttonFor(e.target);if(button&&button!==buttonFor(e.relatedTarget))start(button);}
  function out(e){if(e.pointerType==='touch')return;const button=buttonFor(e.target);if(button&&button!==buttonFor(e.relatedTarget))leave(button);}
  function focus(e){const button=buttonFor(e.target);if(button?.matches(':focus-visible'))start(button,true);}
  function blur(e){const button=buttonFor(e.target);if(button)leave(button);}
  function key(e){if(e.key==='Escape')clear();}
  const events=[['pointerover',over],['pointerout',out],['pointerleave',()=>{clearTimeout(timer.current);candidate.current=null;clearTimeout(hideTimer.current);hideTimer.current=setTimeout(clear,160);}],['pointerdown',clear],['focusin',focus],['focusout',blur],['scroll',clear]];
  events.forEach(([name,fn])=>nav.addEventListener(name,fn));
  window.addEventListener('resize',clear);window.addEventListener('blur',clear);document.addEventListener('keydown',key);document.addEventListener('visibilitychange',clear);
  const observer=root?new MutationObserver(()=>{if(root.inert)clear();}):null;
  observer?.observe(root,{attributes:true,attributeFilter:['inert']});
  return()=>{events.forEach(([name,fn])=>nav.removeEventListener(name,fn));window.removeEventListener('resize',clear);window.removeEventListener('blur',clear);document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',clear);observer?.disconnect();clearTimeout(timer.current);clearTimeout(hideTimer.current);candidate.current=null;current.current=null;};
 },[navRef]);
 const sample=preview?NAVIGATION_PREVIEWS[preview.id]:null,item=preview?navigationItem(preview.id):null;
 const Icon=item?.icon||BookOpen;
 if(typeof document==='undefined')return null;
 return createPortal(<AnimatePresence>{preview&&sample&&item&&<motion.aside key="sidebar-feature-preview" aria-hidden="true" data-preview-for={preview.id} className="sidebar-feature-preview"
  initial={{opacity:0,scale:reduce?1:.985,x:preview.x+(reduce?0:5),y:preview.y}}
  animate={{opacity:1,scale:1,x:preview.x,y:preview.y}}
  exit={{opacity:0,scale:reduce?1:.99,transition:{duration:reduce?0:.16,ease:REVEAL_EASE}}}
  transition={reduce?{duration:0}:{x:POSITION_SPRING,y:POSITION_SPRING,opacity:{duration:.24,ease:REVEAL_EASE},scale:{duration:.28,ease:REVEAL_EASE}}}
  style={{width:preview.width,height:preview.height}}>
  <AnimatePresence initial={false} mode="sync"><motion.div key={preview.id} className="sidebar-preview-content" initial={reduce?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0,y:reduce?0:-3,transition:{duration:reduce?0:.12}}} transition={{duration:reduce?0:.23,ease:REVEAL_EASE}}>
   <InteractiveDemoPlayer sample={sample}/>
   <div className="sidebar-preview-heading"><Icon size={16}/><strong>{item.label}</strong><ArrowUpRight size={14}/></div>
   <p>{sample.description}</p><small className="sidebar-preview-caption">Feature preview · Example only</small>
  </motion.div></AnimatePresence>
 </motion.aside>}</AnimatePresence>,document.body);
}
