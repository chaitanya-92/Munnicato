import React,{useEffect,useRef,useState} from 'react';
import { ArrowLeft, ArrowRight, AudioLines, BookOpen, GraduationCap, HardDrive, Mic2, TrendingUp, Video, X, MessageCircle } from 'lucide-react';
import AppModal from './AppModal.jsx';
import InteractiveDemoPlayer from './InteractiveDemoPlayer.jsx';
import {NAVIGATION_PREVIEWS} from '../config/navigationPreviews.js';
import '../styles/practice-assistant.css';

const TOUR = [
  {icon:BookOpen,title:'Your daily practice plan',description:'Set your own targets for five-minute videos, everyday questions, vocabulary, grammar, sentence starters and mouth gym practice.',target:'daily-plan',action:'Open Daily Practice'},
  {icon:Video,title:'Record yourself',description:'Use the Studio for mirrored video practice or Voice Recorder for audio-only sessions.',target:'studio',action:'Open Studio'},
  {icon:AudioLines,title:'Review how you speak',description:'Replay recordings, listen without video or watch muted. Saved recordings require transcription, which supports filler detection and text-based coaching.',target:'recordings',action:'View recordings'},
  {icon:GraduationCap,title:'Practice a specific skill',description:'Explore coaching exercises, pronunciation drills and speaking topics.',target:'coach',action:'Explore coaching'},
  {icon:BookOpen,title:'Learn every day',description:'Build vocabulary, correct common grammar mistakes and learn better questions through guided exercises.',target:'questions',action:'Explore learning'},
  {icon:TrendingUp,title:'Track your progress',description:'See your practice history and available feedback. Saved original audio and video stay in your own Google Drive.',target:'insights',action:'Open Insights'},
  {icon:MessageCircle,title:'Practice with AI',description:'Create a personalized conversation prompt for ChatGPT or another AI tool, then practice in its voice mode if available.',target:'ai',action:'Build a practice prompt'},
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
    <div ref={body} className="practice-ai-body product-tour-body">{NAVIGATION_PREVIEWS[item.target]?<InteractiveDemoPlayer key={item.target} sample={NAVIGATION_PREVIEWS[item.target]} controls/>:<div className="product-tour-art"><Icon size={42} strokeWidth={1.5}/></div>}<h3 ref={heading} tabIndex={-1}>{item.title}</h3><p>{item.description}</p><button type="button" className="btn btn-outline" onClick={()=>{ if(item.target==='ai') onPractice(); else onNavigate(item.target); }}>{item.action}<ArrowRight size={15}/></button></div>
    <footer className="practice-ai-footer"><button type="button" className="btn btn-ghost" onClick={()=>step>0?move(step-1):onClose()}>{step>0?<><ArrowLeft size={15}/> Back</>:'Skip tour'}</button><button type="button" className="btn btn-primary" onClick={()=>step===TOUR.length-1?onFinish():move(step+1)}>{step===TOUR.length-1?'Finish tour':'Next'}<ArrowRight size={15}/></button></footer>
  </AppModal>;
}
