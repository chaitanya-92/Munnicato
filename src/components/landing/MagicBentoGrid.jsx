import React,{useState,useEffect} from 'react';
import {motion,AnimatePresence,useReducedMotion} from 'motion/react';
import {ArrowUpRight,ChevronLeft,ChevronRight} from 'lucide-react';
import InteractiveDemoPlayer from '../InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../../config/navigationPreviews.js';
const pageSize=()=>typeof window==='undefined'?4:window.innerWidth<640?1:window.innerWidth<1000?2:4;
export default function MagicBentoGrid({items,onOpenDestination}){
 const reduced=useReducedMotion(),[size,setSize]=useState(pageSize),[page,setPage]=useState(0);
 useEffect(()=>{const resize=()=>{setSize(pageSize());setPage(0)};window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize)},[]);
 const total=Math.max(1,Math.ceil(items.length/size)),index=Math.min(page,total-1);
 const move=delta=>setPage((index+delta+total)%total);
 return <div className="ml-feature-carousel" aria-label="Munnicato platform features" aria-roledescription="carousel">
 <div className="ml-carousel-toolbar"><span aria-live="polite">Features {index*size+1}–{Math.min((index+1)*size,items.length)} of {items.length}</span><div className="join"><button type="button" className="btn btn-outline btn-sm join-item" onClick={()=>move(-1)} aria-label="Previous features"><ChevronLeft size={17}/></button><button type="button" className="btn btn-outline btn-sm join-item" onClick={()=>move(1)} aria-label="Next features"><ChevronRight size={17}/></button></div></div>
 <AnimatePresence mode="wait" initial={false}><motion.div key={index+':'+size} className="ml-bento-grid ml-carousel-grid" initial={reduced?false:{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduced?0:-12}} transition={{duration:reduced?0:.18}}>
 {items.slice(index*size,(index+1)*size).map(({icon:Icon,heading,text,destination,label})=><motion.button key={destination} type="button" className="ml-bento-card" whileTap={reduced?undefined:{scale:.99}} onClick={()=>onOpenDestination(destination)} aria-label={heading+': '+text+' Open in workspace'}><div className="ml-bento-surface"><span className="ml-bento-top"><span>{label}</span><Icon size={18} aria-hidden="true"/></span><InteractiveDemoPlayer sample={NAVIGATION_PREVIEWS[destination]}/><span className="ml-bento-copy"><strong>{heading}</strong><span>{text}</span></span><span className="ml-bento-arrow" aria-hidden="true"><ArrowUpRight size={18}/></span></div></motion.button>)}
 </motion.div></AnimatePresence>
 <div className="ml-carousel-dots" role="group" aria-label="Feature pages">{Array.from({length:total},(_,i)=><button type="button" key={i} className={'ml-carousel-dot'+(i===index?' is-current':'')} aria-label={'Show feature page '+(i+1)} aria-pressed={i===index} onClick={()=>setPage(i)}/>)}</div></div>
}
