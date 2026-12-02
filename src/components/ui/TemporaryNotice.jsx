import React,{useEffect,useId,useState} from 'react';
import {Info,X} from 'lucide-react';
import {AnimatePresence,motion} from 'motion/react';
import {useStudioMotion} from '../motion/StudioMotionPolicy.jsx';
import '../../styles/temporary-notice.css';

/** First visit per session, then available on demand without consuming a page row. */
export default function TemporaryNotice({id,title='Practice note',children,duration=10000}){
 const storageKey='munnicato-notice:'+id,contentId=useId(),reduced=useStudioMotion().disabled;
 const [open,setOpen]=useState(()=>{try{return !sessionStorage.getItem(storageKey)}catch{return true}});
 const [hover,setHover]=useState(false),[focus,setFocus]=useState(false);
 function dismiss(){setOpen(false);setHover(false);setFocus(false);try{sessionStorage.setItem(storageKey,'1')}catch{}}
 useEffect(()=>{
  if(!open||hover||focus)return;
  const timer=setTimeout(dismiss,duration);
  return()=>clearTimeout(timer);
 },[open,hover,focus,duration,storageKey]);
 return <div className="muni-temporary-notice" onKeyDown={e=>{if(e.key==='Escape'&&open)dismiss()}}>
  <button type="button" className="btn btn-ghost btn-sm" aria-expanded={open} aria-controls={open?contentId:undefined} onClick={()=>open?dismiss():setOpen(true)}><Info size={15}/><span>{title}</span></button>
  <AnimatePresence initial={false}>{open&&<motion.aside id={contentId} className="muni-temporary-notice-card" initial={reduced?false:{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:reduced?1:0,y:reduced?0:-4}} transition={{duration:reduced?0:.18}} onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}}>
   <div role="status"><strong>{title}</strong><p>{children}</p></div><button type="button" className="btn btn-ghost btn-square btn-sm" aria-label="Dismiss practice notice" onClick={dismiss}><X size={15}/></button>
  </motion.aside>}</AnimatePresence>
 </div>;
}
