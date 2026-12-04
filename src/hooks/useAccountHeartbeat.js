import {useEffect,useRef} from 'react';
import {request} from '../lib/api.js';

const MIN_INTERVAL=4*60*1000;
const INTERVAL=5*60*1000;

// Shared account revalidation, separate from active practice time accounting.
// Use the newest callback without restarting the heartbeat on every render.
export default function useAccountHeartbeat(connected,userId,onAccessChanged){
 const callback=useRef(onAccessChanged);
 callback.current=onAccessChanged;
 useEffect(()=>{
  if(!connected||!userId)return;
  let alive=true,inFlight=false,last=0;
  async function heartbeat(){
   if(!alive||inFlight||document.visibilityState!=='visible'||Date.now()-last<MIN_INTERVAL)return;
   last=Date.now();inFlight=true;
   try{await request('/api/activity',{method:'POST'});}
   catch(error){if(alive&&(error.httpStatus===401||error.httpStatus===403))callback.current?.(error);}
   finally{inFlight=false;}
  }
  const timer=window.setInterval(heartbeat,INTERVAL);
  document.addEventListener('visibilitychange',heartbeat);
  return()=>{alive=false;window.clearInterval(timer);document.removeEventListener('visibilitychange',heartbeat);};
 },[connected,userId]);
}
