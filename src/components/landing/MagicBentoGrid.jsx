import React,{useRef,useState,useEffect} from 'react';
import {ArrowUpRight,ChevronLeft,ChevronRight} from 'lucide-react';
import {LayoutGroup,motion} from 'motion/react';
import {SlidingIndicator} from '../motion/PremiumMotion.jsx';
import InteractiveDemoPlayer from '../InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../../config/navigationPreviews.js';
export default function MagicBentoGrid({items,onOpenDestination}){
 const track=useRef(null),[active,setActive]=useState(0),[hovered,setHovered]=useState(null);
 useEffect(()=>{
  const el=track.current;if(!el)return;
  let frame=0;
  const update=()=>{frame=0;const left=el.scrollLeft;let nearest=0,distance=Infinity;for(let i=0;i<el.children.length;i++){const d=Math.abs(el.children[i].offsetLeft-el.children[0].offsetLeft-left);if(d<distance){distance=d;nearest=i}}setActive(nearest)};
  const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)};
  el.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
  return()=>{el.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);cancelAnimationFrame(frame)};
 },[]);
 function move(direction){const el=track.current;if(!el)return;const step=el.children[1]?el.children[1].offsetLeft-el.children[0].offsetLeft:el.clientWidth;el.scrollBy({left:direction*step,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 return <div className="ml-native-carousel" aria-label="Explore platform features" aria-roledescription="carousel">
 <div className="ml-carousel-toolbar"><span>Explore {items.length} learning tools</span><div className="muni-action-group"><button type="button" className="btn btn-outline btn-sm" aria-label="Previous features" onClick={()=>move(-1)}><ChevronLeft size={17}/></button><button type="button" className="btn btn-outline btn-sm" aria-label="Next features" onClick={()=>move(1)}><ChevronRight size={17}/></button></div></div>
 <LayoutGroup id="landing-feature-selection"><motion.div layoutScroll className="ml-native-track" ref={track} onPointerLeave={()=>setHovered(null)} tabIndex={0} aria-label="Swipe or scroll horizontally to browse features">
 {items.map(({icon:Icon,heading,text,destination,label},i)=><button key={destination} type="button" className="ml-native-card" onPointerEnter={e=>{if(e.pointerType!=='touch')setHovered(i)}} onFocus={()=>setHovered(i)} onBlur={()=>setHovered(null)} onClick={()=>onOpenDestination(destination)}><SlidingIndicator active={i===active} hovered={i===hovered} className="ml-carousel-indicator" radius={16}/><span className="ml-bento-top"><span>{label}</span><Icon size={18}/></span>{Math.abs(i-active)<=3&&NAVIGATION_PREVIEWS[destination]?<InteractiveDemoPlayer sample={NAVIGATION_PREVIEWS[destination]} autoPlay={i===active}/>:<span className="ml-native-placeholder"><Icon size={32} strokeWidth={1.5}/></span>}<strong>{heading}</strong><span className="ml-native-description">{text}</span><span className="ml-native-link">Explore <ArrowUpRight size={14}/></span></button>)}
 </motion.div></LayoutGroup><span className="ml-ring-hint">Swipe or scroll horizontally to explore all features.</span></div>
}
