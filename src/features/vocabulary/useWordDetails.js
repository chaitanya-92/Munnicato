import {useEffect,useState} from 'react';
import {request} from '../../lib/api.js';
const cache=new Map(),pending=new Map(),queue=[];
let active=0;
function drain(){while(active<4&&queue.length){const next=queue.shift();active++;next().finally(()=>{active--;drain();});}}
function lookup(word){
 if(cache.has(word))return Promise.resolve(cache.get(word));
 if(pending.has(word))return pending.get(word);
 const task=new Promise((resolve,reject)=>{queue.push(async()=>{
  try{const value=await request('/api/dictionary/'+encodeURIComponent(word));if(cache.size>=350)cache.delete(cache.keys().next().value);cache.set(word,value);resolve(value);}catch(error){reject(error);}
 });drain();});
 pending.set(word,task);
 task.then(()=>pending.delete(word),()=>pending.delete(word));
 return task;
}
export default function useWordDetails(word,enabled=true){
 const [state,setState]=useState({word:null,value:null,error:'',loading:false});
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  if(!word||!enabled)return;
  let alive=true;
  setState({word,value:cache.get(word)||null,error:'',loading:!cache.has(word)});
  lookup(word).then(value=>{if(alive)setState({word,value,error:'',loading:false});},error=>{if(alive)setState({word,value:null,error:error.message,loading:false});});
  return()=>{alive=false;};
 },[word,enabled,attempt]);
 const visible=state.word===word?state:{word,value:cache.get(word)||null,error:'',loading:enabled&&!!word};
 return {...visible,retry:()=>setAttempt(n=>n+1)};
}
