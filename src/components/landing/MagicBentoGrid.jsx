import React,{useState,useRef} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {ArrowUpRight,ChevronLeft,ChevronRight} from 'lucide-react';
import InteractiveDemoPlayer from '../InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../../config/navigationPreviews.js';
export default function MagicBentoGrid({items,onOpenDestination}){
 const [active,setActive]=useState(0),reduce=useReducedMotion(),start=useRef(null);
 const n=items.length;if(!n)return null;
 const move=d=>setActive(i=>(i+d+n)%n),item=items[active];
 return <div className="ml-ring-carousel" aria-label="Platform feature carousel" onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}}}>
 <div className="ml-ring-stage" onPointerDown={e=>{start.current=e.clientX}} onPointerCancel={()=>{start.current=null}} onPointerUp={e=>{if(start.current!==null&&Math.abs(e.clientX-start.current)>40){move(e.clientX<start.current?1:-1);e.preventDefault()}start.current=null}}>
 {items.map((entry,i)=>{const offset=((i-active+n+Math.floor(n/2))%n)-Math.floor(n/2);const angle=offset*Math.PI/4;const front=Math.abs(offset)<=2;const Icon=entry.icon;if(!front)return null;return <motion.button key={entry.destination} type="button" className={'ml-ring-card'+(offset===0?' is-current':'')} aria-label={'Focus '+entry.heading} aria-pressed={offset===0} onClick={()=>setActive(i)} initial={false} animate={{x:Math.sin(angle)*265,y:Math.abs(offset)*9,rotateY:-offset*25,scale:1-Math.abs(offset)*.12,opacity:1-Math.abs(offset)*.22}} transition={reduce?{duration:0}:{type:'spring',stiffness:240,damping:29}} style={{zIndex:5-Math.abs(offset)}}><span className="ml-bento-top"><span>{entry.label}</span><Icon size={17}/></span>{offset===0&&NAVIGATION_PREVIEWS[entry.destination]?<InteractiveDemoPlayer sample={NAVIGATION_PREVIEWS[entry.destination]}/>:<span className="ml-ring-symbol"><Icon size={48} strokeWidth={1.2}/></span>}<strong>{entry.heading}</strong></motion.button>})}
 </div><div className="ml-ring-detail"><button type="button" className="btn btn-outline btn-sm" aria-label="Previous feature" onClick={()=>move(-1)}><ChevronLeft size={18}/></button><div aria-live="polite"><small>{active+1} / {n} · {item.label}</small><h3>{item.heading}</h3><p>{item.text}</p></div><button type="button" className="btn btn-outline btn-sm" aria-label="Next feature" onClick={()=>move(1)}><ChevronRight size={18}/></button></div><button type="button" className="btn btn-primary ml-ring-open" onClick={()=>onOpenDestination(item.destination)}>Open in workspace <ArrowUpRight size={16}/></button></div>
}
