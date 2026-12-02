import React,{useState,useEffect} from 'react';
import {ChevronLeft,ChevronRight,Volume2,Square} from 'lucide-react';
import PronunciationGuide from '../../components/ui/PronunciationGuide.jsx';
import {googleUtterance} from '../../lib/googleVoices.js';
export default function DailyLessonCards({items,kind,hidden=false}){
 const [page,setPage]=useState(0),[playing,setPlaying]=useState(null),[error,setError]=useState('');
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 useEffect(()=>()=>{if(supported)window.speechSynthesis.cancel();},[supported,page]);
 const perPage=5,pages=Math.max(1,Math.ceil(items.length/perPage)),current=Math.min(page,pages-1);
 const isWord=kind==='vocabulary',isQuestion=kind==='questions';
 function play(text){
  try{window.speechSynthesis.cancel();setError('');if(playing===text){setPlaying(null);return;}
   const utterance=googleUtterance(text);utterance.onend=()=>setPlaying(value=>value===text?null:value);utterance.onerror=e=>{setPlaying(value=>value===text?null:value);if(!['canceled','interrupted'].includes(e.error))setError('Reference audio unavailable. Check Settings → Voice.');};
   setPlaying(text);window.speechSynthesis.speak(utterance);
  }catch(e){setPlaying(null);setError(e.message||'Audio unavailable.');}
 }
 function changePage(n){if(supported)window.speechSynthesis.cancel();setPlaying(null);setPage(n);}
 return <section className="daily-lesson-bank" aria-label={isWord?'Daily vocabulary':isQuestion?'Question types':'Daily expressions'}>
  <div className="daily-lesson-bank-heading"><strong>{items.length} {isWord?'words':isQuestion?'question types':'expressions'}</strong><span className="journey-meta">{items.length?current*perPage+1:0}–{Math.min(items.length,(current+1)*perPage)} of {items.length}</span><div className="daily-lesson-pager"><button type="button" className="btn btn-outline btn-sm" aria-label="Previous lesson cards" disabled={current===0} onClick={()=>changePage(current-1)}><ChevronLeft size={15}/></button><button type="button" className="btn btn-outline btn-sm" aria-label="Next lesson cards" disabled={current===pages-1} onClick={()=>changePage(current+1)}><ChevronRight size={15}/></button></div></div>
  <div key={current} className="daily-lesson-rows">{items.slice(current*perPage,(current+1)*perPage).map((item,i)=>{const text=isWord?item.word:isQuestion?item.example:item.text;return <article className="daily-lesson-row" key={item.id||item.word||item.text}>
   <div className="daily-lesson-row-title"><span className="journey-meta">{String(current*perPage+i+1).padStart(2,'0')}</span><strong>{isWord?item.word:isQuestion?item.title:item.text}</strong>{isWord&&<PronunciationGuide ipa={item.ipa} compact/>}<button type="button" className="btn btn-outline btn-sm daily-lesson-audio" aria-label={(playing===text?'Stop: ':'Listen: ')+text} disabled={!supported} onClick={()=>play(text)}>{playing===text?<Square size={14}/>:<Volume2 size={15}/>} {playing===text?'Stop':'Listen'}</button></div>
   {!hidden&&<div className="daily-lesson-row-body">{isQuestion?<><p><b>When to ask:</b> {item.when}</p><p><b>Pattern:</b> {item.pattern}</p><div className="daily-real-life"><span className="journey-meta">{item.situation||"Everyday conversation"}</span><p><b>Ask:</b> {item.example}</p>{item.reply&&<p><b>Possible reply:</b> {item.reply}</p>}</div></>:<><p><b>Meaning:</b> {item.meaning}</p>{item.context&&<p><b>When to use:</b> {item.context}{item.register?' · '+item.register:''}</p>}<div className="daily-real-life"><span className="journey-meta">{item.situation||"Sentence usage"}</span><p><b>Example:</b> {item.example}</p>{item.example&&<button type="button" className="btn btn-outline btn-sm" onClick={()=>play(item.example)} disabled={!supported||!item.example}>{playing===item.example?<Square size={13}/>:<Volume2 size={13}/>} {playing===item.example?"Stop":"Hear sentence"}</button>}</div></>}</div>}
  </article>;})}</div>
  <p className="journey-meta">{isWord&&items.some(item=>item.source==='Compiled dictionary')&&<>Includes dictionary examples. <a href="/vocabulary-licenses.txt" target="_blank" rel="noreferrer">Data sources and licenses</a>. </>}Listen to the configured English reference voice. {isWord?'Sounds-like spelling is approximate; bold syllables indicate main stress. Accents may vary.':''}</p>{error&&<p role="alert">{error}</p>}
 </section>;
}
