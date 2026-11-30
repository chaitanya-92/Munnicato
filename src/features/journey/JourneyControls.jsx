import {googleUtterance} from '../../lib/googleVoices.js';
import React,{useEffect,useState} from 'react';
import {request} from '../../lib/api.js';
import {Volume2,Square} from 'lucide-react';
import SelectControl from '../../components/ui/SelectControl.jsx';
export const choices=values=>values.map(([value,label])=>({value,label}));
export const LEVEL_OPTIONS=choices([['A1','A1 · Beginner'],['A2','A2 · Elementary'],['B1','B1 · Intermediate'],['B2','B2 · Upper intermediate'],['C1','C1 · Advanced'],['C2','C2 · Proficient'],['unsure','Not sure — assess me']]);
export const FOCUS_OPTIONS=choices([['language','Language accuracy'],['delivery','Vocal delivery'],['body','Body language'],['presentation','Presentation skills'],['conversation','Conversation skills'],['listening','Listening']]);
export const journeyRequest=(path,method,body)=>request('/api/journey'+path,{method,headers:{'Content-Type':'application/json','X-Munnicato-Journey':'1'},...(body===undefined?{}:{body:JSON.stringify(body)})});
export function FieldSelect({label,value,options,onChange,disabled,multiple=false}){return <div className="journey-field"><span>{label}</span><SelectControl {...{label,value,options,onChange,disabled,multiple}} placeholder={multiple?'Choose one or more':'Select an option'}/>{multiple&&<small className="journey-meta">{value.length} selected · choose multiple options</small>}</div>;}
export function Notes({label,value,onChange,placeholder}){return <label className="journey-field">{label}<textarea maxLength={600} value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;}
export function Options({options,value,onChange,disabled=false}){return <div className="journey-options" role="group" aria-label="Choose an answer">{options.map((label,i)=><button key={i} type="button" className="btn btn-outline" aria-pressed={value===i} disabled={disabled} onClick={()=>onChange(i)}>{String.fromCharCode(65+i)}. {label}</button>)}</div>;}
export function ListenButton({text}){
 const [error,setError]=useState(''),supported=typeof window!=='undefined'&&'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;
 useEffect(()=>()=>{if(supported)window.speechSynthesis.cancel();},[text,supported]);
 function play(){try{window.speechSynthesis.cancel();const utterance=googleUtterance(text);utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))setError('Google voice playback failed. Check your connection and Settings → Voice.');};setError('');window.speechSynthesis.speak(utterance);}catch(error){setError(error.message);}}
 return <div><div className="journey-actions"><button type="button" className="btn btn-outline btn-sm" disabled={!supported} onClick={play}><Volume2 size={15}/> Listen to reference</button><button type="button" className="btn btn-ghost btn-sm" disabled={!supported} onClick={()=>window.speechSynthesis.cancel()}><Square size={13}/> Stop</button></div><p className="journey-meta">{error||(!supported?'Browser speech is unavailable. Use the transcript for reading practice, not a listening score.':'Google English reference voice; not a human recording.')}</p></div>;
}
export function PracticeTimer({seconds=300}){
 const [left,setLeft]=useState(seconds),[end,setEnd]=useState(null);
 useEffect(()=>{if(!end)return;const tick=()=>{const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));setLeft(remaining);if(!remaining)setEnd(null);};tick();const timer=setInterval(tick,200);return()=>clearInterval(timer);},[end]);
 return <div className="journey-example"><span className="journey-meta">Practice timer · optional guide</span><strong className="journey-timer">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</strong><div className="journey-actions"><button type="button" className="btn btn-primary btn-sm" onClick={()=>end?setEnd(null):setEnd(Date.now()+(left||seconds)*1000)}>{end?'Pause':left===0?'Repeat':'Start timer'}</button><button type="button" className="btn btn-outline btn-sm" onClick={()=>{setEnd(null);setLeft(seconds);}}>Reset</button></div></div>;
}
