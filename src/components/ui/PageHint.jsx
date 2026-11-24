import React,{useState} from 'react';
import {Lightbulb,ChevronDown,ChevronUp} from 'lucide-react';
export default function PageHint({id,title,steps}){
 const key='munnicato-hint-v2-'+id;
 const [open,setOpen]=useState(()=>{try{return sessionStorage.getItem(key)!=='closed';}catch{return true;}});
 function toggle(){const next=!open;setOpen(next);try{sessionStorage.setItem(key,next?'open':'closed');}catch{}}
 return <section className="muni-page-hint" aria-label={title}>
  <button type="button" className="muni-page-hint-toggle" aria-expanded={open} onClick={toggle}><Lightbulb size={17}/><strong>{title}</strong><span>{open?'Hide':'Show'} hints</span>{open?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</button>
  {open&&<ol>{steps.map((step,i)=><li key={step}><span>{i+1}</span>{step}</li>)}</ol>}
 </section>;
}
