import {itemKey} from '../../config/flexiblePractice.js';
import React,{useState,useEffect} from 'react';
import {Volume2,Square} from 'lucide-react';
import ContextExamples from '../../components/ui/ContextExamples.jsx';
import PronunciationGuide from '../../components/ui/PronunciationGuide.jsx';
import {googleUtterance} from '../../lib/googleVoices.js';
export default function DailyLessonCards({items,kind,hidden=false,voiceUri,ratings={},onRate,saving=false}){
 const [playing,setPlaying]=useState(null),[error,setError]=useState('');
 const [revealed,setRevealed]=useState(null);
 useEffect(()=>{setRevealed(null);},[hidden,kind]);
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 useEffect(()=>()=>{if(supported)window.speechSynthesis.cancel();},[supported]);
 const isWord=kind==='vocabulary',isQuestion=kind==='questions';
 function play(text){
  try{window.speechSynthesis.cancel();setError('');if(playing===text){setPlaying(null);return;}
   const utterance=googleUtterance(text,voiceUri?{uri:voiceUri}:{});utterance.onend=()=>setPlaying(value=>value===text?null:value);utterance.onerror=e=>{setPlaying(value=>value===text?null:value);if(!['canceled','interrupted'].includes(e.error))setError('Reference audio unavailable. Check Settings → Voice.');};
   setPlaying(text);window.speechSynthesis.speak(utterance);
  }catch(e){setPlaying(null);setError(e.message||'Audio unavailable.');}
 }
 return <section className="daily-lesson-bank" aria-label={isWord?'Daily vocabulary':isQuestion?'Question types':'Daily expressions'}>
  <div className="daily-lesson-bank-heading"><strong>{items.length} {isWord?'words':isQuestion?'question types':'expressions'}</strong><span className="journey-meta">{onRate?items.filter(x=>['again','good','easy'].includes(ratings[itemKey(x,kind)])).length+' / '+items.length+' reviewed':'Scroll through all '+items.length}</span></div>
  <div className="daily-lesson-rows">{items.map((item,i)=>{const text=isWord?item.word:isQuestion?item.example:item.text,key=itemKey(item,kind),rating=ratings[key];return <article className="daily-lesson-row" key={item.id||item.word||item.text}>
   <div className="daily-lesson-row-title"><span className="journey-meta">{String(i+1).padStart(2,'0')}</span><strong>{isWord?item.word:isQuestion?item.title:item.text}</strong>{isWord&&<PronunciationGuide ipa={item.ipa} compact/>}<button type="button" className="btn btn-outline btn-sm daily-lesson-audio" aria-label={(playing===text?'Stop: ':'Listen: ')+text} disabled={!supported} onClick={()=>play(text)}>{playing===text?<Square size={14}/>:<Volume2 size={15}/>} {playing===text?'Stop':'Listen'}</button></div>
   {hidden&&<button className="btn btn-outline btn-sm" type="button" aria-expanded={revealed===key} onClick={()=>setRevealed(revealed===key?null:key)}>{revealed===key?'Hide meaning':'Check meaning'}</button>}
   {(!hidden||revealed===key)&&<div className="daily-lesson-row-body">{isQuestion?<><p><b>When to ask:</b> {item.when}</p><p><b>Pattern:</b> {item.pattern}</p><div className="daily-real-life"><span className="journey-meta">{item.situation||"Everyday conversation"}</span><p><b>Ask:</b> {item.example}</p>{item.reply&&<p><b>Possible reply:</b> {item.reply}</p>}</div></>:<><p><b>Meaning:</b> {item.meaning}</p>{item.context&&<p><b>When to use:</b> {item.context}{item.register?' · '+item.register:''}</p>}{item.example&&<div className="daily-real-life"><p><b>Example:</b> {item.example}</p><button type="button" className="btn btn-outline btn-sm" disabled={!supported} onClick={()=>play(item.example)}>{playing===item.example?'Stop':'Hear example'}</button></div>}<details className="daily-grammar-details"><summary>Explore all sentence examples</summary><ContextExamples item={item} kind={isWord?'word':'expression'} renderAudio={(sentence)=><button type="button" className="btn btn-outline btn-sm" aria-label={(playing===sentence?'Stop: ':'Listen: ')+sentence} onClick={()=>play(sentence)} disabled={!supported}>{playing===sentence?<Square size={13}/>:<Volume2 size={13}/>} {playing===sentence?'Stop':'Listen'}</button>}/></details></>}</div>}
   {onRate&&<div className="daily-item-rating" role="group" aria-label={'Recall rating for '+text}>{[['again','Again'],['good','Got it'],['easy','Easy'],['skipped','Skip']].map(([value,label])=><button type="button" className="btn btn-outline btn-sm" key={value} aria-pressed={rating===value} disabled={saving} onClick={()=>onRate(key,value)}>{label}</button>)}{rating&&<button type="button" className="btn btn-outline btn-sm" disabled={saving} onClick={()=>onRate(key,null)}>Undo</button>}<span className="journey-meta" aria-live="polite">{rating==='again'?(isQuestion?'Needs revision':'Due next practice day'):rating==='good'?'Reviewed':rating==='easy'?'Already familiar':rating==='skipped'?'Skipped':''}</span></div>}
  </article>;})}</div>
  <p className="journey-meta">{isWord&&items.some(item=>item.source==='Compiled dictionary')&&<>Includes dictionary examples. <a href="/vocabulary-licenses.txt" target="_blank" rel="noreferrer">Data sources and licenses</a>. </>}{voiceUri?'Listen using the style plan’s selected British or American reference voice.':'Listen using your British or American English voice preference (Settings → Voice).'} {isWord?'Sounds-like spelling is approximate; bold syllables indicate main stress. Written guides follow the supplied dictionary transcription and may differ from your selected accent.':''}</p>{error&&<p role="alert">{error}</p>}
 </section>;
}
