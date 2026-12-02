import React,{useEffect,useState} from 'react';
import {AnimatePresence,motion} from 'motion/react';
import {useStudioMotion} from '../motion/StudioMotionPolicy.jsx';
export default function IntroStepper({steps,enabled=true,title='Session workflow preview',onFinish}){
 const reduced=useStudioMotion().disabled;
 const [visible,setVisible]=useState(enabled),[index,setIndex]=useState(0);
 useEffect(()=>{
  if(!enabled){setVisible(false);return;}
  if(!visible)return;
  const tick=reduced?null:setInterval(()=>setIndex(i=>Math.min(i+1,steps.length-1)),1200);
  const hide=setTimeout(()=>setVisible(false),Math.max(3400,steps.length*1200+700));
  return()=>{clearInterval(tick);clearTimeout(hide)};
 },[enabled,visible,steps.length,reduced]);
 useEffect(()=>{if(!visible)onFinish?.()},[visible,onFinish]);
 return <AnimatePresence initial={false}>{visible&&enabled&&<motion.div className="muni-intro-stepper" initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:reduced?1:0}} transition={{duration:reduced?0:.18}} style={{overflow:'hidden'}}><div className="studio-flow-steps" aria-label={title}>{steps.map((label,i)=><span key={i} className={index===i?'is-current':index>i?'is-complete':''}><i>{i+1}</i>{label}</span>)}</div></motion.div>}</AnimatePresence>
}
