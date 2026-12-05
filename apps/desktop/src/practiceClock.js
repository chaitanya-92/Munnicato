import {useEffect} from 'react';
import {localDay} from '../../../src/config/dailyPractice.js';
import {readState,writeState} from './storage.js';
let pending=Promise.resolve();
export function usePracticeClock(route){
 useEffect(()=>{if(['settings','references','analytics'].includes(route))return;
 let last=performance.now(),lastInput=last,seconds=0;
 const touch=()=>{lastInput=performance.now();};
 const flush=()=>{const amount=Math.floor(seconds);if(!amount)return;seconds-=amount;const day=localDay();pending=pending.catch(()=>{}).then(async()=>{const key='activity:'+day,old=(await readState(key))||{};await writeState(key,{...old,[route]:(old[route]||0)+amount});});pending.catch(e=>console.error('Practice time not saved',e));};
 const tick=()=>{const now=performance.now(),elapsed=Math.min(2,(now-last)/1000);last=now;if(document.visibilityState==='visible'&&document.hasFocus()&&now-lastInput<120000)seconds+=elapsed;};
 const timer=setInterval(tick,1000),save=setInterval(flush,15000);
 const hidden=()=>{last=performance.now();flush();};
 for(const name of ['pointerdown','keydown','wheel'])window.addEventListener(name,touch,{passive:true});
 document.addEventListener('visibilitychange',hidden);window.addEventListener('blur',hidden);
 return()=>{clearInterval(timer);clearInterval(save);flush();for(const name of ['pointerdown','keydown','wheel'])window.removeEventListener(name,touch);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('blur',hidden);};
 },[route]);
}
