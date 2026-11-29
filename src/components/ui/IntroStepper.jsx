import React,{useEffect,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
export default function IntroStepper({steps,enabled=true}){
 const reduced=useReducedMotion();
 const [visible,setVisible]=useState(enabled),[index,setIndex]=useState(0);
 useEffect(()=>{
  if(!enabled){setVisible(false);return;}
  if(!visible)return;
  const tick=setInterval(()=>setIndex(i=>Math.min(i+1,steps.length-1)),900);
  const hide=setTimeout(()=>setVisible(false),steps.length*900+700);
  return()=>{clearInterval(tick);clearTimeout(hide)};
 },[enabled,visible,steps.length]);
 return <AnimatePresence initial={false}>{visible&&enabled&&<motion.div className="muni-intro-stepper" initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0,marginBottom:0}} transition={{duration:reduced?0:.25}} style={{overflow:'hidden'}}><div className="studio-flow-steps" aria-label="Session workflow preview">{steps.map((label,i)=><span key={label} className={index===i?'is-current':index>i?'is-complete':''}><i>{i+1}</i>{label}</span>)}</div></motion.div>}</AnimatePresence>
}
