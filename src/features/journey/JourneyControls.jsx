import {ScrollSelectionList,ScrollSelectionRow} from '../../components/motion/ScrollSelectionList.jsx';
import {googleUtterance} from '../../lib/googleVoices.js';
import React,{useEffect,useId,useState} from 'react';
import {LayoutGroup} from 'motion/react';
import {SlidingIndicator} from '../../components/motion/PremiumMotion.jsx';
import {request} from '../../lib/api.js';
import {Volume2,Square} from 'lucide-react';
import SelectControl from '../../components/ui/SelectControl.jsx';
export const choices=values=>values.map(([value,label])=>({value,label}));
export const LEVEL_OPTIONS=choices([['A1','A1 · Beginner'],['A2','A2 · Elementary'],['B1','B1 · Intermediate'],['B2','B2 · Upper intermediate'],['C1','C1 · Advanced'],['C2','C2 · Proficient'],['unsure','Not sure — assess me']]);
export const FOCUS_OPTIONS=choices([['language','Language accuracy'],['delivery','Vocal delivery'],['body','Body language'],['presentation','Presentation skills'],['conversation','Conversation skills'],['listening','Listening']]);
export const journeyRequest=(path,method,body)=>request('/api/journey'+path,{method,headers:{'Content-Type':'application/json','X-Munnicato-Journey':'1'},...(body===undefined?{}:{body:JSON.stringify(body)})});
export function FieldSelect({label,value,options,onChange,disabled,multiple=false}){return <div className="journey-field"><span>{label}</span><SelectControl {...{label,value,options,onChange,disabled,multiple}} placeholder={multiple?'Choose one or more':'Select an option'}/>{multiple&&<small className="journey-meta">{value.length} selected · choose multiple options</small>}</div>;}
export function Notes({label,value,onChange,placeholder}){return <label className="journey-field">{label}<textarea maxLength={600} value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;}
/** Shared independent selection and hover indicators for vertical journey lists.
 * Section headings remain in the grid, outside the interactive rows.
 */
export function JourneySelectionList({items,value,onChange,ariaLabel,className='',itemClassName='',disabled=false}){
 if(className.split(' ').includes('journey-task-list'))return <ScrollSelectionList className={className+' journey-animated-list'} role="group" aria-label={ariaLabel}>{items.map(item=><React.Fragment key={item.value}>{item.heading&&<span className="journey-phase-label">{item.heading}</span>}<ScrollSelectionRow selected={value===item.value} className={'journey-selection-item '+itemClassName} aria-pressed={value===item.value} disabled={disabled||item.disabled} onClick={()=>onChange(item.value)}><span className="journey-selection-content">{item.content}</span></ScrollSelectionRow></React.Fragment>)}</ScrollSelectionList>;
 return <JourneyAnswerSelection {...{items,value,onChange,ariaLabel,className,itemClassName,disabled}}/>;
}
function JourneyAnswerSelection({items,value,onChange,ariaLabel,className='',itemClassName='',disabled=false}){
 const id=useId(),[hovered,setHovered]=useState(null),[focused,setFocused]=useState(null);
 const highlight=hovered??focused;
 return <LayoutGroup id={'journey-selection-'+id}>
  <div className={className+' journey-animated-list'} role="group" aria-label={ariaLabel} onPointerLeave={()=>setHovered(null)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(null);}}>
   {items.map(item=><React.Fragment key={item.value}>
    {item.heading&&<span className="journey-phase-label" onPointerEnter={()=>setHovered(null)}>{item.heading}</span>}
    <button type="button" className={'motion-pill-item journey-selection-item '+itemClassName} aria-pressed={value===item.value} disabled={disabled||item.disabled} onPointerEnter={event=>{if(event.pointerType!=='touch')setHovered(item.value);}} onFocus={event=>setFocused(event.currentTarget.matches(':focus-visible')?item.value:null)} onClick={()=>onChange(item.value)}>
     <SlidingIndicator active={value===item.value} hovered={!disabled&&!item.disabled&&highlight===item.value} rounded={false} radius={8}/>
     <span className="journey-selection-content">{item.content}</span>
    </button>
   </React.Fragment>)}
  </div>
 </LayoutGroup>;
}
export function Options({options,value,onChange,disabled=false}){
 return <JourneySelectionList className="journey-options" itemClassName="btn btn-outline" ariaLabel="Choose an answer" value={value} onChange={onChange} disabled={disabled} items={options.map((label,i)=>({value:i,content:String.fromCharCode(65+i)+'. '+label}))}/>;
}
export function ListenButton({text,compact=false,voiceUri}){
 const [error,setError]=useState(''),[playing,setPlaying]=useState(false),supported=typeof window!=='undefined'&&'speechSynthesis'in window&&'SpeechSynthesisUtterance'in window;
 useEffect(()=>()=>{if(supported)window.speechSynthesis.cancel();},[text,supported]);
 function play(){try{window.speechSynthesis.cancel();const utterance=googleUtterance(text,voiceUri?{uri:voiceUri}:{});utterance.onend=()=>setPlaying(false);utterance.onerror=e=>{setPlaying(false);if(!['canceled','interrupted'].includes(e.error))setError('Google voice playback failed. Check your connection and Settings → Voice.');};setError('');setPlaying(true);window.speechSynthesis.speak(utterance);}catch(error){setPlaying(false);setError(error.message);}}
 function stop(){window.speechSynthesis.cancel();setPlaying(false);}
 return <div className={compact?'journey-listen-compact':undefined}><div className="journey-actions"><button type="button" className="btn btn-outline btn-sm" disabled={!supported} onClick={compact&&playing?stop:play} aria-label={compact?(playing?'Stop: ':'Listen: ')+text:undefined}>{compact&&playing?<Square size={13}/>:<Volume2 size={15}/>} {compact?(playing?'Stop':'Listen'):'Listen to reference'}</button>{!compact&&<button type="button" className="btn btn-ghost btn-sm" disabled={!supported} onClick={stop}><Square size={13}/> Stop</button>}</div>{(!compact||error||!supported)&&<p className="journey-meta">{error||(!supported?'Browser speech is unavailable. Use the transcript for reading practice, not a listening score.':'Google English reference voice; not a human recording.')}</p>}</div>;
}
export function PracticeTimer({seconds=300}){
 const [left,setLeft]=useState(seconds),[end,setEnd]=useState(null);
 useEffect(()=>{if(!end)return;const tick=()=>{const remaining=Math.max(0,Math.ceil((end-Date.now())/1000));setLeft(remaining);if(!remaining)setEnd(null);};tick();const timer=setInterval(tick,200);return()=>clearInterval(timer);},[end]);
 return <div className="journey-example"><span className="journey-meta">Practice timer · optional guide</span><strong className="journey-timer">{String(Math.floor(left/60)).padStart(2,'0')}:{String(left%60).padStart(2,'0')}</strong><div className="journey-actions"><button type="button" className="btn btn-primary btn-sm" onClick={()=>end?setEnd(null):setEnd(Date.now()+(left||seconds)*1000)}>{end?'Pause':left===0?'Repeat':'Start timer'}</button><button type="button" className="btn btn-outline btn-sm" onClick={()=>{setEnd(null);setLeft(seconds);}}>Reset</button></div></div>;
}
