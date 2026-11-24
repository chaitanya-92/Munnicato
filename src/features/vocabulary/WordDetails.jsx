import React,{useEffect,useRef,useState} from 'react';
import {Volume2,ExternalLink} from 'lucide-react';
import useWordDetails from './useWordDetails.js';
export default function WordDetails({item,speak,enabled=true,compact=false}){
 const details=useWordDetails(item.id,enabled);
 const audio=useRef(null);
 const [audioError,setAudioError]=useState('');
 const phonetics=details.value?.phonetics||[],senses=details.value?.senses||[];
 const primary=phonetics.find(p=>p.text&&p.audio)||phonetics.find(p=>p.text)||phonetics[0];
 useEffect(()=>()=>{audio.current?.pause();},[item.id]);
 function hear(p){
  setAudioError('');
  audio.current?.pause();
  if(!p?.audio){speak?.(item.text);return;}
  const player=new Audio(p.audio);audio.current=player;
  player.play().catch(()=>{setAudioError('Dictionary audio unavailable. Playing browser pronunciation instead.');speak?.(item.text);});
 }
 const definitions=item.meaning?[{definition:item.meaning,example:item.example,part:''},...senses.filter(s=>s.definition!==item.meaning)]:senses;
 return <div className={'word-details'+(compact?' is-compact':'')}>
  <div className="word-pronunciations" aria-label="Word pronunciation">
   {phonetics.filter(p=>p.text).slice(0,compact?1:3).map((p,i)=><div key={p.text+'-'+i}><strong>{p.text}</strong><button type="button" className="btn btn-outline btn-sm" onClick={()=>hear(p)} aria-label={'Hear pronunciation '+(i+1)+' of '+item.text}><Volume2 size={15}/> {p.audio?'Hear recording':'Browser voice'}</button>{p.license&&<a href={p.license} target="_blank" rel="noopener noreferrer" className="word-audio-license">Audio license</a>}</div>)}
   {!phonetics.some(p=>p.text)&&<div><span>{details.loading?'Loading pronunciation…':'Written pronunciation unavailable'}</span><button type="button" className="btn btn-outline btn-sm" onClick={()=>hear(primary)}><Volume2 size={15}/> {primary?.audio?'Hear recording':'Browser voice'}</button></div>}
   {audioError&&<small role="status">{audioError}</small>}
  </div>
  {definitions.length>0?<div className="word-senses">{definitions.slice(0,compact?1:3).map((sense,i)=><div key={i}>{sense.part&&<span className="word-part">{sense.part}</span>}<p>{sense.definition}</p>{sense.example&&<p className="word-example">“{sense.example}”</p>}</div>)}</div>:details.loading?<p role="status">Loading meaning and examples…</p>:<p>{details.error?'Dictionary lookup unavailable.':'No dictionary definition returned for this word.'}</p>}
  {!compact&&phonetics.some(p=>!p.audio)&&<p className="word-voice-note">Browser voices may differ from the written pronunciation or accent.</p>}
  {details.error&&<button type="button" className="btn btn-outline btn-xs" onClick={details.retry}>Retry dictionary</button>}
  <div className="word-source"><a href={'https://en.wiktionary.org/wiki/'+encodeURIComponent(item.text)} target="_blank" rel="noopener noreferrer">Dictionary source <ExternalLink size={12}/></a><span> · <a href="https://dictionaryapi.dev/" target="_blank" rel="noopener noreferrer">Free Dictionary API</a> · <a href={details.value?.license||'https://en.wiktionary.org/wiki/Wiktionary:Copyrights'} target="_blank" rel="noopener noreferrer">Source license</a></span></div>
 </div>;
}
