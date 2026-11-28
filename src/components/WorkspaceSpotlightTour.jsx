import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {motion,useReducedMotion} from 'motion/react';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {loadWorkspaceRoute} from '../config/workspaceRoutes.js';
import {WORKSPACE_TOUR,placeTourCard,clipTourRect,tourPointer,spotlightPanels,retainTourGeometry} from '../config/workspaceTour.js';
import '../styles/workspace-tour.css';

const WAIT_LIMIT=12000;
// Shared non-overshooting tween keeps all four mask edges and the outline aligned.
const TOUR_TRAVEL={duration:.34,ease:[.22,1,.36,1]};
function viewport(){return {width:window.innerWidth,height:window.innerHeight};}
function visibleAnchor(selector,scope=document){
 return Array.from(scope.querySelectorAll(selector)).find(el=>{
  const r=el.getBoundingClientRect();
  if(r.width<=12||r.height<=12||el.closest('[hidden]')||r.right<=0||r.left>=window.innerWidth)return false;
  for(let node=el;node&&node!==document.body;node=node.parentElement){
   const style=getComputedStyle(node);
   if(style.visibility==='hidden'||style.display==='none'||Number(style.opacity)<.85)return false;
  }
  return true;
 });
}
function routeFrame(view){
 return Array.from(document.querySelectorAll('#home [data-workspace-route]')).find(el=>el.dataset.workspaceRoute===view&&el.getClientRects().length&&!el.closest('[hidden]'));
}
function anchorRect(anchor){
 if(!anchor?.isConnected)return null;
 const {width,height}=viewport(),raw=anchor.getBoundingClientRect();
 const top=anchor.closest('#home')?Math.max(0,document.querySelector('.workspace-topbar')?.getBoundingClientRect().bottom||0):0;
 let rect=clipTourRect(raw,width,height,top);
 if(!rect)return null;
 // Cutouts respect scrolling panels instead of highlighting clipped controls.
 for(let el=anchor.parentElement;el&&el!==document.body;el=el.parentElement){
  const style=getComputedStyle(el),bounds=el.getBoundingClientRect();
  if(/auto|scroll|hidden|clip/.test(style.overflowY)){rect.top=Math.max(rect.top,bounds.top+el.clientTop);rect.bottom=Math.min(rect.bottom,bounds.top+el.clientTop+el.clientHeight);}
  if(/auto|scroll|hidden|clip/.test(style.overflowX)){rect.left=Math.max(rect.left,bounds.left+el.clientLeft);rect.right=Math.min(rect.right,bounds.left+el.clientLeft+el.clientWidth);}
 }
 rect.width=rect.right-rect.left;rect.height=rect.bottom-rect.top;
 return rect.width>=12&&rect.height>=12?rect:null;
}
function revealAnchor(anchor){
 const r=anchor.getBoundingClientRect(),clipped=anchorRect(anchor);
 // No scroll for visible targets, fixed chrome or the AI floating button.
 if(clipped&&clipped.height>=Math.min(r.height,window.innerHeight*.65)-2&&clipped.width>=Math.min(r.width,window.innerWidth*.85)-2)return;
 if(anchor.closest('.workspace-topbar,.practice-ai-trigger'))return;
 const nav=anchor.closest('.sidebar-tree-navigation');
 if(nav){const area=nav.getBoundingClientRect();nav.scrollTop+=r.top-area.top-(nav.clientHeight-r.height)/2;return;}
 // scrollIntoView is permitted here because document scrolling is not locked.
 anchor.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
async function prepareRoute(route){
 if(!route)return;
 let timer;
 try{
  await Promise.race([
   Promise.all([loadWorkspaceRoute(route),route==='speech-training'?import('../features/pronunciation/SpeechTraining.jsx'):Promise.resolve()]),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Page load timed out')),WAIT_LIMIT);})
  ]);
 }finally{clearTimeout(timer);}
}
export default function WorkspaceSpotlightTour({view,initialStep=0,onStepChange,onClose,onFinish,onNavigate,onRetryRoute}){
 const reduce=useReducedMotion();
 const [step,setStep]=useState(()=>Math.min(WORKSPACE_TOUR.length-1,Math.max(0,initialStep)));
 const [geometry,setGeometry]=useState({...viewport(),rect:null,key:null,lastRect:null});
 const [cardSize,setCardSize]=useState({width:340,height:250});
 const [phase,setPhase]=useState('locating'),[error,setError]=useState(''),[retry,setRetry]=useState(0),[pending,setPending]=useState(null);
 const card=useRef(null),heading=useRef(null),overlay=useRef(null),closeRef=useRef(onClose),navigateRef=useRef(onNavigate),viewRef=useRef(view),alive=useRef(false),lock=useRef(false);
 closeRef.current=onClose;navigateRef.current=onNavigate;viewRef.current=view;
 const item=WORKSPACE_TOUR[step],total=WORKSPACE_TOUR.length,geometryKey=step+':'+view+':'+retry;
 // Keep the actual page layout intact: locking body overflow changes the
 // sticky header/grid geometry, and breaks programmatic scroll on mobile.
 // The portal intercepts input; inert prevents interaction with live controls.
 useLayoutEffect(()=>{
  alive.current=true;
  const root=document.getElementById('root'),wasInert=root?.inert,previous=document.activeElement;
  if(root)root.inert=true;
  function keyboard(e){
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current?.();return;}
   if(e.key!=='Tab')return;
   const buttons=Array.from(card.current?.querySelectorAll('button:not([disabled])')||[]);
   const first=buttons[0],last=buttons[buttons.length-1];
   if(!first){e.preventDefault();return;}
   if(!buttons.includes(document.activeElement)||(e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  }
  const layer=overlay.current;
  const blockScroll=e=>{if(!card.current?.contains(e.target))e.preventDefault();};
  layer?.addEventListener('wheel',blockScroll,{passive:false});
  layer?.addEventListener('touchmove',blockScroll,{passive:false});
  document.addEventListener('keydown',keyboard,true);
  return()=>{alive.current=false;document.removeEventListener('keydown',keyboard,true);layer?.removeEventListener('wheel',blockScroll);layer?.removeEventListener('touchmove',blockScroll);if(root)root.inert=Boolean(wasInert);if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector('.workspace-guide-help')?.focus({preventScroll:true});};
 },[]);
 useLayoutEffect(()=>{heading.current?.focus({preventScroll:true});},[step]);
 useLayoutEffect(()=>{
  const el=card.current;if(!el)return;
  const measure=()=>{const r=el.getBoundingClientRect();setCardSize(old=>old.width===r.width&&old.height===r.height?old:{width:r.width,height:r.height});};
  measure();const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;observer?.observe(el);window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
 },[]);
 useLayoutEffect(()=>{
  let active=true,anchor=null,observer=null,frame=0,timer=0,stable=0,previousRect=null,scrolled=false;
  let started=performance.now();
  setPhase('locating');setError('');
  setGeometry(old=>retainTourGeometry(old,viewport(),null,geometryKey));
  function update(rect){setGeometry(old=>{const next=retainTourGeometry(old,viewport(),rect,geometryKey);return JSON.stringify(old)===JSON.stringify(next)?old:next;});}
  function locate(){
   if(!active)return;
   const elapsed=performance.now()-started;
   const readyRoute=!item.route||view===item.route;
   const page=readyRoute?routeFrame(view):null;
   if(document.querySelector('#home [data-workspace-route-error]')){
    setPhase('error');setError('This page could not render. Go back, retry the step, or skip the tour.');update(null);return;
   }
   // Wait for the committed route subtree, not merely the changed URL.
   // The speech lab has a nested lazy boundary; never use its parent title
   // as a substitute while the real exercise is still loading.
   if(readyRoute&&(!item.route||page)){
    const global=item.id==='navigation'||item.id==='ai';
    const scope=global?document:page;
    if(scope){
     const previousAnchor=anchor;
     anchor=item.selectors.map(selector=>visibleAnchor(global?selector:selector.replace(/^#home\s+(?:\.workspace-page-frame\s+)?/,''),scope)).find(Boolean)||null;
     if(!anchor&&elapsed>3500&&item.id!=='training'&&page&&!page.querySelector('.muni-loader'))anchor=visibleAnchor('h1',page)||visibleAnchor('header',page)||visibleAnchor('h2',page);
     if(anchor!==previousAnchor){scrolled=false;stable=0;previousRect=null;}
    }
   }
   if(anchor){
    if(!scrolled){revealAnchor(anchor);scrolled=true;}
    const rect=anchorRect(anchor);
    if(rect){
     const signature=[rect.left,rect.top,rect.width,rect.height].map(Math.round).join(',');
     stable=signature===previousRect?stable+1:0;previousRect=signature;
     if(stable>=1){
      update(rect);setPhase('ready');observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;observer?.observe(anchor);return;
     }
    }
   }
   if(elapsed>=WAIT_LIMIT){
    update(null);setPhase('error');setError('The highlighted control did not become visible. Retry this step, go back, or skip it.');return;
   }
   timer=setTimeout(locate,80);
  }
  function refresh(){
   if(!active)return;
   const rect=anchorRect(anchor);update(rect);
   if(!rect){observer?.disconnect();observer=null;anchor=null;scrolled=false;stable=0;previousRect=null;setPhase('locating');started=performance.now();clearTimeout(timer);timer=setTimeout(locate,80);}
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh);}
  timer=setTimeout(locate,40);
  const onViewportChange=()=>{if(anchor)schedule();else update(null);};
  window.addEventListener('resize',onViewportChange);window.addEventListener('scroll',onViewportChange,true);
  window.visualViewport?.addEventListener('resize',onViewportChange);
  return()=>{active=false;clearTimeout(timer);cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',onViewportChange);window.removeEventListener('scroll',onViewportChange,true);window.visualViewport?.removeEventListener('resize',onViewportChange);};
 },[step,view,retry,item,geometryKey]);
 // Preload the next page while the current explanation is being read.
 useEffect(()=>{const next=WORKSPACE_TOUR[step+1]?.route;if(next&&next!==view)void prepareRoute(next).catch(()=>{});},[step,view]);
 async function move(next){
  const target=WORKSPACE_TOUR[next];if(!target||lock.current)return;
  lock.current=true;setPending(next);setError('');
  try{
   await prepareRoute(target.route);
   if(!alive.current)return;
   if(target.route&&target.route!==viewRef.current&&navigateRef.current(target.route)===false)throw new Error('Save or discard your pending changes before continuing.');
   if(next===step&&document.querySelector('#home [data-workspace-route-error]'))onRetryRoute?.();
   setPhase('locating');setStep(next);onStepChange?.(next);setRetry(n=>n+1);
  }catch(cause){if(alive.current)setError(cause.message?.startsWith('Save or discard')?cause.message:'The next page could not be loaded. Your current page is unchanged. Please try again.');}
  finally{lock.current=false;if(alive.current)setPending(null);}
 }
 const ready=phase==='ready'&&geometry.key===geometryKey&&Boolean(geometry.rect);
 const {width,height}=geometry;
 // During locating the old cutout is only a visual bridge. It never enables Next.
 // Avoid the former collapse-to-center, then jump-to-anchor sequence.
 const displayRect=ready?geometry.rect:geometry.lastRect;
 const position=placeTourCard(displayRect,width,height,cardSize.width,cardSize.height);
 const pointer=tourPointer(displayRect,position,Math.min(cardSize.width,width-24),Math.min(cardSize.height,height-24));
 const panels=spotlightPanels(displayRect,width,height);
 const travel=reduce?{duration:0}:TOUR_TRAVEL;
 return createPortal(<div ref={overlay} className="workspace-spotlight-tour" data-tour-step={item.id} data-tour-state={pending!==null?'loading':ready?'ready':phase}>
  <div className="workspace-tour-mask" aria-hidden="true">{panels.map(({id,...style})=><motion.div key={id} className="workspace-tour-shade" initial={false} animate={{...style,opacity:ready?1:.22}} transition={travel}/>)}</div>
  {displayRect&&<motion.div className="workspace-tour-outline" aria-hidden="true" initial={false} animate={{left:displayRect.left,top:displayRect.top,width:displayRect.width,height:displayRect.height,opacity:ready?1:0}} transition={travel}/>}
  <motion.div aria-hidden="true" className="workspace-tour-pointer" data-side={position.side} initial={false} animate={{left:pointer?.left??position.left,top:pointer?.top??position.top,opacity:ready&&pointer?1:0}} transition={reduce?travel:{...travel,opacity:{duration:ready ? .18 : .1,delay:ready ? .14 : 0}}}/>
  <motion.section ref={card} role="dialog" aria-modal="true" aria-label="Munnicato walkthrough" className="workspace-tour-card" data-side={position.side} initial={false}
   animate={{left:position.left,top:position.top}} transition={travel}>
   <div className="workspace-tour-meta"><strong>Step {step+1} of {total}</strong><button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Skip tour</button></div>
   <motion.div key={item.id} className="workspace-tour-copy" initial={reduce?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={reduce?{duration:0}:{duration:.24,ease:[.22,1,.36,1]}}>
    <h2 ref={heading} tabIndex={-1}>{item.title}</h2><p>{item.description}</p>
   </motion.div>
   {pending!==null?<small role="status">Opening {WORKSPACE_TOUR[pending].title}…</small>:phase==='locating'&&<small role="status">Waiting for the page to render…</small>}
   {error&&<small role="alert">{error}</small>}
   {phase==='error'&&pending===null&&<div className="workspace-tour-recovery"><button type="button" className="btn btn-outline btn-sm" onClick={()=>move(step)}>Retry step</button>{step<total-1&&<button type="button" className="btn btn-ghost btn-sm" onClick={()=>move(step+1)}>Skip this step</button>}</div>}
   <div className="workspace-tour-dots" role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step+1}>{WORKSPACE_TOUR.map((s,i)=><span key={s.id} className={i===step?'is-current':i<step?'is-done':''}/>)}</div>
   <div className="workspace-tour-actions"><button type="button" className="btn btn-outline btn-sm" disabled={step===0||pending!==null} onClick={()=>move(step-1)}><ArrowLeft size={15}/> Previous</button><button type="button" className="btn btn-primary btn-sm" disabled={pending!==null||(!ready&&step!==total-1)} onClick={()=>step===total-1?onFinish():move(step+1)}>{step===total-1?'Finish tour':'Next'}<ArrowRight size={15}/></button></div>
  </motion.section>
 </div>,document.body);
}
