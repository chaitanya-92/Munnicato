import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {BookOpen,Volume2,Square,ExternalLink,X} from 'lucide-react';
import {placePopover} from '../../lib/popoverPlacement.js';
import {selectedWord} from '../../lib/selectedWord.js';
import useWordDetails from '../../features/vocabulary/useWordDetails.js';
import PronunciationGuide from '../ui/PronunciationGuide.jsx';
import {googleUtterance} from '../../lib/googleVoices.js';
import '../../styles/selection-dictionary.css';

const excluded='input,textarea,select,button,a,[contenteditable]:not([contenteditable="false"]),[data-no-word-lookup],.growth-daily,.growth-page,[role="dialog"],[role="listbox"],[role="option"],.writing-feedback,.articulation-feedback,.training-review-report';
const element=node=>node?.nodeType===1?node:node?.parentElement;
function readSelection(){
 const selection=window.getSelection();
 if(!selection||selection.isCollapsed||selection.rangeCount!==1)return null;
 const range=selection.getRangeAt(0),root=document.querySelector('#home .workspace-page-frame');
 if(!root||!root.contains(range.startContainer)||!root.contains(range.endContainer))return null;
 const a=element(range.startContainer),b=element(range.endContainer),common=element(range.commonAncestorContainer);
 if([a,b,common].some(n=>!n||n.closest(excluded)))return null;
 const word=selectedWord(selection.toString());if(!word)return null;
 const rect=range.getBoundingClientRect();
 if(!rect.width||!rect.height||rect.bottom<=0||rect.top>=window.innerHeight)return null;
 const host=root.getBoundingClientRect();
 if(rect.bottom<=host.top||rect.top>=host.bottom)return null;
 return {word,rect,theme:root.closest('[data-theme]')?.getAttribute('data-theme')||'munnicato'};
}
function useLookupVoice(word){
 const [playing,setPlaying]=useState(false),[error,setError]=useState('');
 const current=useRef(null);
 useEffect(()=>()=>{if(current.current){current.current.onend=null;current.current.onerror=null;window.speechSynthesis?.cancel();current.current=null;}},[]);
 function stop(){if(current.current){current.current.onend=null;current.current.onerror=null;current.current=null;window.speechSynthesis?.cancel();}setPlaying(false);}
 function speak(){
  try{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)throw Error('Audio playback is unavailable in this browser.');
   const u=googleUtterance(word);window.speechSynthesis.cancel();current.current=u;setError('');setPlaying(true);
   u.onend=()=>{if(current.current===u){current.current=null;setPlaying(false);}};
   u.onerror=e=>{if(current.current===u){current.current=null;setPlaying(false);if(!['canceled','interrupted'].includes(e.error))setError('Pronunciation playback unavailable.');}};
   window.speechSynthesis.speak(u);
  }catch(e){setPlaying(false);setError(e.message);}
 }
 return {playing,error,stop,speak};
}
function DictionaryContent({word}){
 const details=useWordDetails(word,true,'selection'),voice=useLookupVoice(word);
 const [more,setMore]=useState(false);
 const senses=details.value?.senses||[],ipa=details.value?.phonetics?.find(p=>p.text)?.text;
 return <>
 <div className="selection-dictionary-word"><div><h2>{word}</h2>{ipa?<><PronunciationGuide ipa={ipa} compact/><span className="selection-dictionary-muted">{ipa.startsWith('/')?ipa:'/'+ipa+'/'}{details.value?.phonetics?.find(p=>p.text===ipa)?.accent==='US'?' · US':''}</span></>:!details.loading&&<span className="selection-dictionary-muted">Listen for pronunciation</span>}</div><button type="button" className="btn btn-outline btn-sm" aria-label={voice.playing?'Stop pronunciation':'Hear pronunciation of '+word} onClick={()=>voice.playing?voice.stop():voice.speak()}>{voice.playing?<Square size={15}/>:<Volume2 size={16}/>}</button></div>
 {voice.error&&<p className="selection-dictionary-muted" role="status">{voice.error}</p>}
 {details.loading?<div className="selection-dictionary-loading" role="status"><span className="selection-dictionary-skeleton"/><span className="selection-dictionary-skeleton short"/><span className="selection-dictionary-muted">Looking up meaning…</span></div>:details.error?<div role="status"><p>No dictionary result is available right now. Try again or search Google.</p><button className="btn btn-outline btn-sm" onClick={details.retry}>Retry</button></div>:senses.length?<div className="selection-dictionary-senses">{senses.slice(0,more?5:1).map((sense,i)=><div key={i}>{sense.part&&<span className="selection-dictionary-part">{sense.part}</span>}<p>{sense.definition}</p>{sense.example&&<p className="selection-dictionary-example">“{sense.example}”</p>}</div>)}{senses.length>1&&<button className="selection-dictionary-more" type="button" aria-expanded={more} onClick={()=>setMore(x=>!x)}>{more?'Show less':'More meanings'}</button>}</div>:<p>No definition found. Try the Google lookup below.</p>}
 <footer className="selection-dictionary-footer"><a href={'https://www.google.com/search?q='+encodeURIComponent(word+' meaning pronunciation')} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Search Google <ExternalLink size={12}/></a>{details.value?.source==='editorial'?<span className="selection-dictionary-muted">Munnicato learning dictionary</span>:details.value?.source==='bundled'?<a href="/vocabulary-licenses.txt" target="_blank" rel="noopener noreferrer" className="selection-dictionary-muted">Bundled dictionary sources & licenses</a>:<><a href={'https://en.wiktionary.org/wiki/'+encodeURIComponent(word)} target="_blank" rel="noopener noreferrer" className="selection-dictionary-muted">Dictionary source</a><a href="https://dictionaryapi.dev/" target="_blank" rel="noopener noreferrer" className="selection-dictionary-muted">Free Dictionary API</a></>}{details.value?.license&&<a href={details.value.license} target="_blank" rel="noopener noreferrer" className="selection-dictionary-muted">License</a>}</footer>
 </>;
}
export default function SelectionDictionary({enabled=true,route}){
 const [picked,setPicked]=useState(null),popup=useRef(null),dismissRef=useRef(()=>{});
 useEffect(()=>{
  setPicked(null);
  if(!enabled)return;
  let timer,held=false,inside=false,blocked=false;
  function dismiss(){clearTimeout(timer);setPicked(null);blocked=true;}
  dismissRef.current=dismiss;
  function inspect(){if(held||inside||blocked)return;setPicked(readSelection());}
  function schedule(){clearTimeout(timer);if(!held&&!inside&&!blocked)timer=setTimeout(inspect,280);}
  function down(e){inside=!!popup.current?.contains(e.target);if(inside)return;held=true;blocked=false;clearTimeout(timer);setPicked(null);}
  function up(){held=false;if(!inside)schedule();}
  function change(){if(!inside)schedule();}
  function key(e){if(e.key==='Escape'&&popup.current){dismiss();return;}if(e.shiftKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){blocked=false;inside=false;schedule();}}
  function scroll(e){if(popup.current&&!popup.current.contains(e.target))dismiss();}
  document.addEventListener('selectionchange',change);
  document.addEventListener('pointerdown',down,true);
  document.addEventListener('pointerup',up,true);
  document.addEventListener('pointercancel',up,true);
  document.addEventListener('keydown',key);
  window.addEventListener('scroll',scroll,true);
  window.addEventListener('resize',dismiss);
  return()=>{clearTimeout(timer);dismissRef.current=()=>{};document.removeEventListener('selectionchange',change);document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',up,true);document.removeEventListener('keydown',key);window.removeEventListener('scroll',scroll,true);window.removeEventListener('resize',dismiss);};
 },[enabled,route]);
 if(!enabled||!picked)return null;
 const style=placePopover(picked.rect,{width:window.innerWidth,height:window.innerHeight},{minWidth:340,maxHeight:360,align:'start'});
 return createPortal(<aside ref={popup} data-theme={picked.theme} className="selection-dictionary" role="region" aria-label={'Dictionary for '+picked.word} style={style}><header><span><BookOpen size={14}/> Quick dictionary</span><button type="button" className="selection-dictionary-close" aria-label="Close dictionary" onClick={()=>dismissRef.current()}><X size={17}/></button></header><DictionaryContent key={picked.word} word={picked.word}/></aside>,document.body);
}
