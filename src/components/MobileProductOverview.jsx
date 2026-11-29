import React from 'react';
import {Mic2,X,Video,AudioLines,GraduationCap,HardDrive,ArrowRight} from 'lucide-react';
import '../styles/practice-assistant.css';
export function MobileProductOverview({onTour,onDismiss}) {
  return <section className="mobile-product-overview" aria-label="Munnicato overview"><div className="mobile-overview-heading"><span className="practice-ai-icon"><Mic2 size={19}/></span><div><h2>Your speaking practice starts here</h2><p>Record, reflect, and improve in five-minute sessions.</p></div>{onDismiss&&<button type="button" className="btn btn-ghost btn-square btn-sm" onClick={onDismiss} aria-label="Dismiss product overview"><X size={16}/></button>}</div><div className="mobile-overview-steps">{[{icon:Video,label:'Record'},{icon:AudioLines,label:'Review'},{icon:GraduationCap,label:'Improve'}].map(({icon:Icon,label})=><span key={label}><Icon size={17}/>{label}</span>)}</div><p className="mobile-overview-privacy"><HardDrive size={15}/> Your saved recordings live in your Google Drive.</p><button type="button" className="btn btn-outline btn-sm w-full" onClick={onTour}>Take a quick tour<ArrowRight size={15}/></button></section>;
}
