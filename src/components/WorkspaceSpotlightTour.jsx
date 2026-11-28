import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {motion,useReducedMotion} from 'motion/react';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {lockOverlayScroll} from '../lib/overlayScrollLock.js';
import {useUiSelector} from '../store/uiStore.js';
import {WORKSPACE_TOUR,placeTourCard,clipTourRect,tourPointer} from '../config/workspaceTour.js';
import '../styles/workspace-tour.css';

function visibleAnchor(selector){
 return Array.from(document.querySelectorAll(selector)).find(el=>{
  const r=el.getBoundingClientRect(),style=getComputedStyle(el);
  return r.width>12&&r.height>12&&style.visibility!=='hidden'&&style.display!=='none'&&!el.closest('[hidden]')&&r.right>0&&r.left<window.innerWidth;
 });
}
export default function WorkspaceSpotlightTour({view,initialStep=0,onStepChange,onClose,onFinish,onNavigate}){
 const theme=useUiSelector(s=>s.theme),reduce=useReducedMotion();
 const [step,setStep]=useState(()=>Math.min(WORKSPACE_TOUR.length-1,Math.max(0,initialStep)));
 const [geometry,setGeometry]=useState({rect:null,width:window.innerWidth,height:window.innerHeight});
 const [cardSize,setCardSize]=useState({width:340,height:250}),[blocked,setBlocked]=useState(false),[waiting,setWaiting]=useState(true);
 const card=useRef(null),heading=useRef(null),closeRef=useRef(onClose);
 closeRef.current=onClose;
 const item=WORKSPACE_TOUR[step],total=WORKSPACE_TOUR.length;
 // This is an explanatory tour: the cutout is visual only. Underlying controls
 // are inert so users cannot accidentally start recordings or change settings.
 useLayoutEffect(()=>{
  const root=document.getElementById('root'),wasInert=root?.inert,previous=document.activeElement;
  if(root)root.inert=true;
  const unlock=lockOverlayScroll();
  function keyboard(e){
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current?.();return;}
   if(e.key!=='Tab')return;
   const buttons=Array.from(card.current?.querySelectorAll('button:not([disabled])')||[]);
   const first=buttons[0],last=buttons[buttons.length-1];
   if(!first){e.preventDefault();return;}
   if(!buttons.includes(document.activeElement)||(e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  }
  document.addEventListener('keydown',keyboard,true);
  return()=>{document.removeEventListener('keydown',keyboard,true);unlock();if(root)root.inert=Boolean(wasInert);if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector('.workspace-guide-help')?.focus({preventScroll:true});};
 },[]);
 useLayoutEffect(()=>{heading.current?.focus({preventScroll:true});},[step]);
 useLayoutEffect(()=>{
  const el=card.current;if(!el)return;
  const measure=()=>{const r=el.getBoundingClientRect();setCardSize(old=>old.width===r.width&&old.height===r.height?old:{width:r.width,height:r.height});};
  measure();const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;observer?.observe(el);window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
 },[]);
 useLayoutEffect(()=>{
  let active=true,anchor=null,observer=null,frame=0,timer=0;
  const started=performance.now();
  setWaiting(true);setGeometry({rect:null,width:window.innerWidth,height:window.innerHeight});
  function measure(){
   if(!active)return;
   const width=window.innerWidth,height=window.innerHeight;
   const top=anchor?.closest('#home')?Math.max(0,document.querySelector('.workspace-topbar')?.getBoundingClientRect().bottom||0):0;
   const rect=anchor?.isConnected?clipTourRect(anchor.getBoundingClientRect(),width,height,top):null;
   setGeometry(old=>{const next={rect,width,height};return JSON.stringify(old)===JSON.stringify(next)?old:next;});
  }
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure);};
  function locate(){
   if(!active)return;
   const elapsed=performance.now()-started;
   const routeReady=!item.route||view===item.route;
   anchor=routeReady?item.selectors.map(visibleAnchor).find(Boolean):null;
   if(!anchor&&routeReady&&elapsed>2200)anchor=visibleAnchor('#home .workspace-page-frame h1')||visibleAnchor('#home .workspace-page-frame header');
   if(anchor){
    anchor.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    measure();setWaiting(false);
    observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;observer?.observe(anchor);
    timer=setTimeout(schedule,220);return;
   }
   if(elapsed<3500)timer=setTimeout(locate,80);
   else{setWaiting(false);measure();}
  }
  timer=setTimeout(locate,40);
  window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);
  return()=>{active=false;clearTimeout(timer);cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);};
 },[step,view,item]);
 function move(next){
  const nextItem=WORKSPACE_TOUR[next];if(!nextItem)return;
  if(nextItem.route&&nextItem.route!==view&&onNavigate(nextItem.route)===false){setBlocked(true);return;}
  setBlocked(false);setStep(next);onStepChange?.(next);
 }
 const {rect,width,height}=geometry;
 const position=placeTourCard(rect,width,height,cardSize.width,cardSize.height);
 const pointer=tourPointer(rect,position,Math.min(cardSize.width,width-24),Math.min(cardSize.height,height-24));
 const path=rect?'M0 0H'+width+'V'+height+'H0Z M'+rect.left+' '+rect.top+'H'+rect.right+'V'+rect.bottom+'H'+rect.left+'Z':'M0 0H'+width+'V'+height+'H0Z';
 return createPortal(<div data-theme={theme} className="workspace-spotlight-tour" data-tour-step={item.id}>
  <svg className="workspace-tour-mask" width="100%" height="100%" aria-hidden="true"><path d={path} fill="rgba(12,24,19,.66)" fillRule="evenodd"/></svg>
  {rect&&<motion.div className="workspace-tour-outline" aria-hidden="true" initial={false} animate={{left:rect.left,top:rect.top,width:rect.width,height:rect.height,opacity:1}} transition={{duration:reduce?0:.14}}/>}
  {pointer&&<motion.div aria-hidden="true" className="workspace-tour-pointer" data-side={position.side} initial={false} animate={{left:pointer.left,top:pointer.top}} transition={{duration:reduce?0:.16,ease:[.2,.75,.25,1]}}/>}
  <motion.section ref={card} role="dialog" aria-modal="true" aria-label="Munnicato walkthrough" className="workspace-tour-card" data-side={position.side} initial={false}
   animate={{left:position.left,top:position.top}} transition={{duration:reduce?0:.16,ease:[.2,.75,.25,1]}}>
   <div className="workspace-tour-meta"><strong>Step {step+1} of {total}</strong><button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Skip tour</button></div>
   <h2 ref={heading} tabIndex={-1}>{item.title}</h2><p>{item.description}</p>
   {waiting&&<small role="status">Finding this feature…</small>}
   {!waiting&&!rect&&<small>This control is not visible in your current layout. You can continue the tour.</small>}
   {blocked&&<small role="alert">Save or discard your pending changes before continuing the tour.</small>}
   <div className="workspace-tour-dots" role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step+1}>{WORKSPACE_TOUR.map((s,i)=><span key={s.id} className={i===step?'is-current':i<step?'is-done':''}/>)}</div>
   <div className="workspace-tour-actions"><button type="button" className="btn btn-outline btn-sm" disabled={step===0} onClick={()=>move(step-1)}><ArrowLeft size={15}/> Previous</button><button type="button" className="btn btn-primary btn-sm" onClick={()=>step===total-1?onFinish():move(step+1)}>{step===total-1?'Finish tour':'Next'}<ArrowRight size={15}/></button></div>
  </motion.section>
 </div>,document.body);
}
