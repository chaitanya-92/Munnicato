import {useEffect,useRef} from 'react';
import {request} from '../lib/api.js';
import {parentView} from '../config/workspaceSubroutes.js';
export default function useActiveLearning(connected,userId,view,recording){
 const current=useRef({view,recording});current.current={view,recording};
 useEffect(()=>{
  if(!connected||!userId||!window.crypto?.randomUUID)return;
  const session=window.crypto.randomUUID();let lastInput=Date.now(),lastRoute='',resume=true,pending=false,dead=false,lastPulse=0,visibilityEpoch=0;
  const touch=()=>{lastInput=Date.now();};
  const visibility=()=>{visibilityEpoch++;resume=true;if(document.visibilityState==='visible')touch();};
  const media=()=>[...document.querySelectorAll('#home audio,#home video')].some(x=>!x.paused&&!x.ended&&!x.muted)||window.speechSynthesis?.speaking;
  async function pulse(){
   const route=parentView(current.current.view),now=Date.now();
   if(dead||pending||route==='welcome'||route==='admin'||document.visibilityState!=='visible'||!document.hasFocus()||(!current.current.recording&&!media()&&now-lastInput>120000)){resume=true;return;}
   if(route!==lastRoute||now-lastPulse>45000)resume=true;
   const initial=resume,epoch=visibilityEpoch;pending=true;
   try{await request('/api/playground/heartbeat',{method:'POST',headers:{'Content-Type':'application/json','X-Munnicato-Journey':'1'},body:JSON.stringify({session,route,resume:initial}),signal:AbortSignal.timeout(12000)});lastRoute=route;lastPulse=now;resume=epoch!==visibilityEpoch;}catch{resume=true;}finally{pending=false;}
  }
  const events=['pointerdown','keydown','scroll','touchstart','pointermove','play'];
  for(const e of events)document.addEventListener(e,touch,{passive:true,capture:true});
  document.addEventListener('visibilitychange',visibility);window.addEventListener('blur',visibility);window.addEventListener('focus',visibility);
  const tick=setInterval(pulse,30000);void pulse();
  return()=>{dead=true;clearInterval(tick);for(const e of events)document.removeEventListener(e,touch,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('blur',visibility);window.removeEventListener('focus',visibility);};
 },[connected,userId]);
}
