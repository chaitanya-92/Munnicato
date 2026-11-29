import React,{useMemo,useState} from 'react';
import {useReducedMotion} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import CircularCarousel from '../reactbits/CircularCarousel/CircularCarousel.jsx';
import InteractiveDemoPlayer from '../InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../../config/navigationPreviews.js';
const xml=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function image(item){
 const sample=NAVIGATION_PREVIEWS[item.destination]||{};
 const title=xml(item.heading),label=xml(item.label),headline=xml(sample.headline||item.heading);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><rect width="320" height="320" rx="20" fill="#fcfdfb"/><rect x="16" y="16" width="288" height="288" rx="14" fill="#e9efe7"/><text x="32" y="49" font-family="Arial,sans-serif" font-size="12" fill="#286d58">'+label+'</text><rect x="32" y="72" width="256" height="132" rx="12" fill="#fff"/><path d="M48 150h12l8-30 12 52 12-38 12 16h20" fill="none" stroke="#286d58" stroke-width="3"/><text x="48" y="102" font-family="Arial,sans-serif" font-size="12" fill="#203b30">'+headline.slice(0,100)+'</text><foreignObject x="32" y="222" width="256" height="70"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 21px Arial,sans-serif;color:#203b30">'+title+'</div></foreignObject></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
export default function MagicBentoGrid({items,onOpenDestination}){
 const [active,setActive]=useState(0),reduce=useReducedMotion();
 const slides=useMemo(()=>items.map(item=>({src:image(item),alt:item.heading,title:item.heading,subtitle:item.label})),[items]);
 const item=items[active]||items[0];if(!item)return null;
 return <div className="ml-original-carousel"><div className="ml-original-ring"><CircularCarousel items={slides} preset="cylinder" intro={reduce?'none':'rise'} autoplay="off" draggable snap focusOnClick momentum={reduce?0:.65} parallax={reduce?0:.15} fadeColor="#f1f4ed" cardWidth={210} gap={18} cornerRadius={15} onChange={setActive} onItemClick={(_,index)=>setActive(index)} /></div><div className="ml-ring-selection"><div><small>{active+1} / {items.length} · {item.label}</small><h3>{item.heading}</h3><p>{item.text}</p><button type="button" className="btn btn-primary btn-sm" onClick={()=>onOpenDestination(item.destination)}>Open in workspace <ArrowUpRight size={15}/></button></div>{NAVIGATION_PREVIEWS[item.destination]&&<InteractiveDemoPlayer key={item.destination} sample={NAVIGATION_PREVIEWS[item.destination]}/>}</div><small className="ml-ring-hint">Scroll horizontally, drag or use arrow keys to explore.</small></div>
}
