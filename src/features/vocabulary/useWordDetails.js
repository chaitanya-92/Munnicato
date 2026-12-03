import {selectionLookup} from './selectionLookup.js';
import {useEffect,useState} from 'react';
import {request} from '../../lib/api.js';
const cache=new Map(),pending=new Map(),queue=[];
let active=0;
function drain(){while(active<4&&queue.length){const next=queue.shift();active++;next().finally(()=>{active--;drain();});}}
function lookup(word,source){
 const key=source+':'+word;
 if(cache.has(key))return Promise.resolve(cache.get(key));
 if(pending.has(key))return pending.get(key);
 const task=new Promise((resolve,reject)=>{queue.push(async()=>{
  try{const value=await (source==='selection'?selectionLookup(word):request('/api/dictionary/'+encodeURIComponent(word)));if(cache.size>=350)cache.delete(cache.keys().next().value);cache.set(key,value);resolve(value);}catch(error){reject(error);}
 });drain();});
 pending.set(key,task);
 task.then(()=>pending.delete(key),()=>pending.delete(key));
 return task;
}
export default function useWordDetails(word,enabled=true,source='library'){
 const key=source+':'+word;
 const [state,setState]=useState({word:null,value:null,error:'',loading:false});
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  if(!word||!enabled)return;
  let alive=true;
  setState({word,value:cache.get(key)||null,error:'',loading:!cache.has(key)});
  lookup(word,source).then(value=>{if(alive)setState({word,value,error:'',loading:false});},error=>{if(alive)setState({word,value:null,error:error.message,loading:false});});
  return()=>{alive=false;};
 },[word,enabled,attempt,source,key]);
 const visible=state.word===word?state:{word,value:cache.get(key)||null,error:'',loading:enabled&&!!word};
 return {...visible,retry:()=>setAttempt(n=>n+1)};
}
