import React,{useEffect,useRef,useState} from 'react';
import { ArrowLeft, ArrowRight, AudioLines, BookOpen, GraduationCap, HardDrive, Mic2, TrendingUp, Video, X, MessageCircle } from 'lucide-react';
import AppModal from './AppModal.jsx';
import InteractiveDemoPlayer from './InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../config/navigationPreviews.js';
import '../styles/practice-assistant.css';

const TOUR = [
 {icon:BookOpen,title:'Start in Daily Practice',description:'Create your personalized training plan or resume your next assigned activity.',target:'daily-plan',action:'Open Daily Practice'},
 {icon:GraduationCap,title:'Personalize your learning',description:'Choose your level, communication goals and practice time.',target:'journey',action:'Open Learning Journey'},
 {icon:BookOpen,title:'Explore extra practice',description:'Use optional exercises and daily goals after your assigned training.',target:'daily-extras',action:'Open Extra Practice'},
 {icon:Video,title:'Record yourself',description:'Use Video Studio or the separate Voice Recorder.',target:'studio',action:'Open Video Studio'},
 {icon:AudioLines,title:'Review how you speak',description:'Replay recordings and use your transcript to reflect on your delivery.',target:'recordings',action:'View recordings'},
 {icon:GraduationCap,title:'Study a speaker technique',description:'Explore 20 curated reference profiles and practise an original speaking exercise.',target:'inspirations',action:'Explore inspirations'},
 {icon:TrendingUp,title:'Track your progress',description:'Review saved practice history and available feedback. Original recordings remain in Google Drive.',target:'insights',action:'Open Insights'}
];
export function MobileProductOverview({onTour,onDismiss}) {
  return <section className="mobile-product-overview" aria-label="Munnicato overview"><div className="mobile-overview-heading"><span className="practice-ai-icon"><Mic2 size={19}/></span><div><h2>Your speaking practice starts here</h2><p>Record, reflect, and improve in five-minute sessions.</p></div>{onDismiss&&<button type="button" className="btn btn-ghost btn-square btn-sm" onClick={onDismiss} aria-label="Dismiss product overview"><X size={16}/></button>}</div><div className="mobile-overview-steps">{[{icon:Video,label:'Record'},{icon:AudioLines,label:'Review'},{icon:GraduationCap,label:'Improve'}].map(({icon:Icon,label})=><span key={label}><Icon size={17}/>{label}</span>)}</div><p className="mobile-overview-privacy"><HardDrive size={15}/> Your saved recordings live in your Google Drive.</p><button type="button" className="btn btn-outline btn-sm w-full" onClick={onTour}>Take a quick tour<ArrowRight size={15}/></button></section>;
}
export default function ProductWalkthrough({onClose,onNavigate,onPractice,onFinish,initialStep=0,onStepChange}) {
  const [step,setStep]=useState(()=>Math.max(0,Math.min(TOUR.length-1,initialStep)));
  const heading=useRef(null);
  const body=useRef(null);
  function move(next){const value=Math.max(0,Math.min(TOUR.length-1,next));setStep(value);onStepChange?.(value);}
  useEffect(()=>{body.current?.scrollTo(0,0);heading.current?.focus({preventScroll:true});},[step]);
  const item=TOUR[step], Icon=item.icon;
  return <AppModal label="Munnicato walkthrough" onClose={onClose} className="practice-ai-modal product-tour-modal max-w-lg p-0">
    <header className="practice-ai-header"><span className="practice-ai-icon"><BookOpen size={21}/></span><div><h2>Discover Munnicato</h2><p>Step {step+1} of {TOUR.length} · Your communication toolkit</p></div><button className="btn btn-ghost btn-square btn-sm" type="button" onClick={onClose} aria-label="Close walkthrough"><X size={19}/></button></header>
    <div className="product-tour-track" role="group" aria-label="Walkthrough steps">{TOUR.map((x,i)=><button type="button" key={x.title} aria-label={`Step ${i+1}: ${x.title}`} aria-current={i===step?'step':undefined} className={i<=step?'is-filled':''} onClick={()=>move(i)}/>)}</div>
    <div ref={body} className="practice-ai-body product-tour-body">{NAVIGATION_PREVIEWS[item.target]?<InteractiveDemoPlayer key={item.target} sample={NAVIGATION_PREVIEWS[item.target]} controls/>:<div className="product-tour-art"><Icon size={42} strokeWidth={1.5}/></div>}<h3 ref={heading} tabIndex={-1}>{item.title}</h3><p>{item.description}</p><button type="button" className="btn btn-outline" onClick={()=>{ onNavigate(item.target); }}>{item.action}<ArrowRight size={15}/></button></div>
    <footer className="practice-ai-footer"><button type="button" className="btn btn-ghost" onClick={()=>step>0?move(step-1):onClose()}>{step>0?<><ArrowLeft size={15}/> Back</>:'Skip tour'}</button><button type="button" className="btn btn-primary" onClick={()=>step===TOUR.length-1?onFinish():move(step+1)}>{step===TOUR.length-1?'Finish tour':'Next'}<ArrowRight size={15}/></button></footer>
  </AppModal>;
}
