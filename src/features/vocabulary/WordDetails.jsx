import React,{useEffect,useRef,useState} from 'react';
import {Volume2,ExternalLink} from 'lucide-react';
import PronunciationGuide from '../../components/ui/PronunciationGuide.jsx';
import useWordDetails from './useWordDetails.js';
export default function WordDetails({item,speak,enabled=true,compact=false}){
 const local=item.dictionary;
 const [requestLive,setRequestLive]=useState(false);
 const locallyComplete=Boolean(local?.meaning&&local?.phonetics?.some(p=>p.text)&&local?.example);
 const details=useWordDetails(item.id,enabled&&(!locallyComplete||requestLive));
 const audio=useRef(null);
 const [audioError,setAudioError]=useState('');
 const localPhonetics=local?.phonetics||[],remotePhonetics=details.value?.phonetics||[];
 const phonetics=[...remotePhonetics,...localPhonetics].filter((p,i,all)=>all.findIndex(q=>q.text===p.text&&q.audio===p.audio)===i);
 const senses=[...(local?.senses||[]),...(details.value?.senses||[])].filter((s,i,all)=>all.findIndex(q=>q.definition===s.definition)===i);
 const primary=phonetics.find(p=>p.text&&p.audio)||phonetics.find(p=>p.text)||phonetics[0];
 const written=[...new Map(phonetics.filter(p=>p.text).map(p=>[p.text,p])).values()];
 useEffect(()=>()=>{audio.current?.pause();},[item.id]);
 function hear(){setAudioError('');speak?.(item.text);}
 const preferred=item.meaning?[{definition:item.meaning,example:item.example,part:''}]:[];
 const definitions=[...preferred,...senses].filter((s,i,all)=>all.findIndex(q=>q.definition.trim().toLowerCase()===s.definition.trim().toLowerCase())===i);
 const [expanded,setExpanded]=useState(false);
 return <div className={'word-details'+(compact?' is-compact':'')}>
  <div className="word-pronunciations" aria-label="Word pronunciation">
   {written.slice(0,compact?1:3).map((p,i)=><div key={p.text+'-'+i}><PronunciationGuide ipa={p.text}/>{p.accent&&<small>{p.accent}</small>}<button type="button" className="btn btn-outline btn-sm" onClick={()=>hear(p)} aria-label={'Hear pronunciation '+(i+1)+' of '+item.text}><Volume2 size={15}/> Google voice</button>{p.license&&<a href={p.license} target="_blank" rel="noopener noreferrer" className="word-audio-license">Audio license</a>}</div>)}
   {!phonetics.some(p=>p.text)&&<div><span>{details.loading?'Loading pronunciation…':'Written pronunciation unavailable'}</span><button type="button" className="btn btn-outline btn-sm" onClick={()=>hear(primary)}><Volume2 size={15}/> Google voice</button></div>}
   {audioError&&<small role="status">{audioError}</small>}
  </div>
  {!compact&&written.length>0&&<details className="word-ipa-details"><summary>IPA (technical pronunciation)</summary>{written.map(p=><p key={p.text}>{p.text}{p.accent?` · ${p.accent}`:""}</p>)}<p>Sounds-like spelling is approximate. Listen to the reference voice for the actual sound.</p></details>}
  {definitions.length>0?<div className="word-senses">{definitions.slice(0,compact||!expanded?1:definitions.length).map((sense,i)=><div key={i}>{sense.part&&<span className="word-part">{sense.part}</span>}<p>{sense.definition}</p>{sense.example&&<p className="word-example">“{sense.example}”</p>}</div>)}</div>:details.loading?<p role="status">Loading meaning and examples…</p>:<p>{details.error?'Dictionary lookup unavailable.':'No dictionary definition returned for this word.'}</p>}
  {!compact&&definitions.length>1&&<button type="button" className="btn btn-ghost btn-xs" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Show primary meaning':'Show additional meanings ('+(definitions.length-1)+')'}</button>}
  {!compact&&phonetics.length>0&&<p className="word-voice-note">Reference audio uses your British or American preference in Settings → Voice. Written guides retain the source dictionary accent.</p>}
  {!compact&&locallyComplete&&!requestLive&&<button type="button" className="btn btn-outline btn-xs" onClick={()=>setRequestLive(true)}>Find additional dictionary meanings</button>}
  {details.error&&<button type="button" className="btn btn-outline btn-xs" onClick={details.retry}>Retry dictionary</button>}
  {local?.meaning&&<div className="word-source">Local dictionary: <a href="/vocabulary-licenses.txt" target="_blank" rel="noopener noreferrer">Wordset / IPA data attribution</a></div>}
  {(!locallyComplete||requestLive)&&<div className="word-source"><a href={'https://en.wiktionary.org/wiki/'+encodeURIComponent(item.text)} target="_blank" rel="noopener noreferrer">Dictionary source <ExternalLink size={12}/></a><span> · <a href="https://dictionaryapi.dev/" target="_blank" rel="noopener noreferrer">Free Dictionary API</a> · <a href={details.value?.license||'https://en.wiktionary.org/wiki/Wiktionary:Copyrights'} target="_blank" rel="noopener noreferrer">Source license</a></span></div>}
 </div>;
}
