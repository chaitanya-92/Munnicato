import FavouriteButton from '../../../src/components/ui/FavouriteButton.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {MessageCircleQuestion,Shuffle,Pencil,Check,X} from 'lucide-react';
import {SPEAKING_TOPICS} from '../../../src/config/speakingTopics.js';
export function suggestSpeakingTopic(current=''){
 const titles=[...new Set(SPEAKING_TOPICS.map(x=>x.title?.trim()).filter(Boolean))];
 const alternatives=titles.filter(x=>x!==current);
 return alternatives[Math.floor(Math.random()*alternatives.length)]||current||'Describe something you learned recently.';
}
export default function StudioTopic({title,onChange,assigned=false,locked=false}){
 const [editing,setEditing]=useState(false),[draft,setDraft]=useState('');const editor=useRef(null);
 useEffect(()=>{if(editing)editor.current?.focus();},[editing]);
 useEffect(()=>{if(locked||assigned)setEditing(false);},[locked,assigned]);
 function apply(){const next=draft.trim();if(!next||locked||assigned)return;onChange(next);setEditing(false);}
 return <section className="studio-topic" aria-label="Speaking topic">
  <header className="studio-topic-header"><span className="studio-topic-label"><MessageCircleQuestion size={16}/>{assigned?'Assigned speaking topic':'Speaking topic'}</span><FavouriteButton kind="speaking" item={{title,prompt:title}} compact/>{!assigned&&<div className="studio-topic-actions"><button type="button" className="btn btn-ghost btn-sm" disabled={locked} onClick={()=>{setEditing(false);onChange(suggestSpeakingTopic(title));}}><Shuffle size={14}/> Suggest topic</button><button type="button" className="btn btn-ghost btn-sm" aria-label="Edit topic" disabled={locked} onClick={()=>{setDraft(title);setEditing(true);}}><Pencil size={14}/></button></div>}</header>
  {editing?<div className="studio-topic-editor"><textarea ref={editor} aria-label="Custom speaking topic" rows={3} maxLength={2000} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setEditing(false);}}}/><div className="studio-topic-actions"><button type="button" className="btn btn-outline btn-sm" onClick={()=>setEditing(false)}><X size={14}/> Cancel</button><button type="button" className="btn btn-primary btn-sm" disabled={!draft.trim()} onClick={apply}><Check size={14}/> Apply topic</button></div></div>:<p className="studio-topic-text" aria-live="polite" key={title}>{title}</p>}
  <small>{assigned?'Follow this prompt during the exercise.':locked?'Your topic stays visible while you speak.':'Use the suggested question or edit it to practise your own topic.'}</small>
 </section>;
}
