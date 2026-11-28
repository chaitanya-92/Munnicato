import {vocabularyRoute} from '../config/workspaceSubroutes.js';
import React,{useDeferredValue,useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,ExternalLink,Mic,Volume2,Settings2} from 'lucide-react';
import useDailyPractice from '../hooks/useDailyPractice.js';
import useVocabularySpeech from '../features/vocabulary/useVocabularySpeech.js';
import WordDetails from '../features/vocabulary/WordDetails.jsx';
import ConversationToolkit from '../features/vocabulary/ConversationToolkit.jsx';
import WordCombinations from '../features/vocabulary/WordCombinations.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import {WORD_COMBINATIONS} from '../config/wordCombinations.js';
import PageHint from '../components/ui/PageHint.jsx';
import { VOCABULARY_LIBRARY,DAILY_VOCABULARY,vocabularyForDay } from '../config/vocabularyLibrary.js';
import SelectControl from '../components/ui/SelectControl.jsx';
import { DELIVERY_OPTIONS } from '../config/speechDelivery.js';
import { storePreference } from '../lib/browserStorage.js';
import '../styles/clear-learning.css';

export default function VocabularyView({connected,onPractice,onOpenPlan,routeSelection,onRouteChange}){
 const plan=useDailyPractice(connected);
 const {date,goals,progress,loading,saving,error,mark}=plan;
 const voice=useVocabularySpeech();
 const [localTab,setTab]=useState('today'),[selected,setSelected]=useState(null),[search,setSearch]=useState(''),[page,setPage]=useState(0),[settings,setSettings]=useState(false);
 const tab=routeSelection?routeSelection.tab||'today':localTab;
 const query=useDeferredValue(search.trim().toLowerCase());
 const daily=useMemo(()=>vocabularyForDay(date,goals.words),[date,goals.words]);
 const learned=new Set(progress.words.map(w=>w.toLowerCase()));
 const matches=useMemo(()=>VOCABULARY_LIBRARY.filter(item=>item.text.includes(query)||item.meaning?.toLowerCase().includes(query)),[query]);
 const count=Math.max(1,Math.ceil(matches.length/20)),safePage=Math.min(page,count-1);
 const list=tab==='today'?daily:matches.slice(safePage*20,safePage*20+20);
 const current=list.find(item=>item.id===selected)||list.find(item=>!learned.has(item.id))||list[0];
 const position=list.findIndex(item=>item.id===current?.id);
 useEffect(()=>{setSelected(null);setPage(0);},[date]);
 const move=offset=>{const target=list[position+offset];if(target)setSelected(target.id);};
 useEffect(()=>{setSelected(null);setSearch('');setPage(0);},[tab]);
 const chooseTab=value=>{if(onRouteChange)onRouteChange(vocabularyRoute(value));else setTab(value);};
 const done=current&&learned.has(current.id);
 async function complete(){if(!current)return;const ok=await mark('words',current.id,!done);if(ok&&!done&&position<list.length-1)setSelected(list[position+1].id);}
 return <section className="vocab-clear" aria-label="Daily vocabulary">
  <header className="vocab-clear-heading"><div><h1>Vocabulary</h1><p>Learn words, natural combinations and conversational expressions.</p></div><button className="btn btn-outline btn-sm" onClick={onOpenPlan}>Daily goals<ArrowRight size={15}/></button></header>
  {tab==='toolkit'?<PageHint id="conversation-toolkit" title="How to practice expressions" steps={['Choose a situation or today’s phrases','Listen and repeat the expression','Use it in context and mark practiced']}/>:tab==='combinations'?<PageHint id="vocabulary-combinations" title="How to use words together" steps={['Learn the whole expression and its meaning','Listen and repeat the phrase in a sentence','Use it in your own spoken response']}/>:<PageHint id="vocabulary" title="How to learn a word" steps={['Read its meaning and examples','Listen to the pronunciation, then repeat','Use it in a sentence and mark practiced']}/>}
  {['today','library'].includes(tab)&&<><p className="vocab-clear-source">{DAILY_VOCABULARY.length.toLocaleString()} complete daily lessons · <a href="/vocabulary-coverage.json" target="_blank" rel="noopener noreferrer">Dictionary coverage</a></p>
  <section className="vocab-clear-progress"><div><strong>{loading?'Loading progress…':learned.size+' / '+goals.words+' words practiced today'}</strong><small>{date} · Your daily goal</small></div><progress className="progress progress-primary" value={loading?0:Math.min(learned.size,goals.words)} max={goals.words} aria-label="Saved practice progress"/></section></>}
  {error&&<div className="alert alert-warning" role="alert"><span>{error}</span><button className="btn btn-outline btn-sm" onClick={plan.retry} disabled={saving}>Retry</button></div>}
  <div className="vocab-clear-toolbar"><div role="group" aria-label="Vocabulary view" className="vocab-clear-tabs">{[['today',"Today's words"],['library','Full library ('+VOCABULARY_LIBRARY.length.toLocaleString()+')'],['combinations','Word combinations ('+WORD_COMBINATIONS.length+')'],['toolkit','Conversation Toolkit']].map(([value,label])=><button key={value} className={'btn btn-sm '+(tab===value?'btn-primary':'btn-outline')} aria-pressed={tab===value} onClick={()=>chooseTab(value)}>{label}</button>)}</div><button type="button" className="btn btn-ghost btn-sm" aria-expanded={settings} onClick={()=>setSettings(v=>!v)}><Settings2 size={16}/> Voice settings</button></div>
  {settings&&<section className="vocab-voice-options"><label>Pronunciation voice<SelectControl label="Pronunciation voice" value={voice.voices.some(v=>v.voiceURI===voice.voiceUri)?voice.voiceUri:'auto'} onChange={v=>{voice.setVoiceUri(v);storePreference('munnicato-pronunciation-voice',v);}} options={[{value:'auto',label:'Recommended English voice'},...voice.voices.map(v=>({value:v.voiceURI,label:v.name+' · '+v.lang}))]}/></label><label>Speaking speed<SelectControl label="Pronunciation delivery" value={voice.delivery} options={DELIVERY_OPTIONS} onChange={v=>{voice.setDelivery(v);storePreference('munnicato-pronunciation-delivery',v);}}/></label></section>}
  {tab==='toolkit'?<ConversationToolkit routeSelection={routeSelection} onRouteChange={onRouteChange} plan={plan} connected={connected} voice={voice} onPractice={onPractice}/>:tab==='combinations'?<WordCombinations voice={voice} onPractice={onPractice}/>:<>{tab==='library'&&<SearchField label="Search vocabulary" placeholder="Search a word…" value={search} onChange={value=>{setSearch(value);setPage(0);setSelected(null);}}/>}
  <div className="vocab-clear-grid">
   <aside className="vocab-word-list" aria-label={tab==='today'?"Today's word list":'Vocabulary results'}><h2>{tab==='today'?'Your word list':matches.length+' matches'}</h2>{list.map((word,i)=><button type="button" key={word.id} aria-current={current?.id===word.id?'true':undefined} className={current?.id===word.id?'is-current':''} onClick={()=>setSelected(word.id)}><span className="vocab-word-number">{(tab==='library'?safePage*20:0)+i+1}</span><strong>{word.text}</strong>{learned.has(word.id)&&<Check size={15}/>}</button>)}{tab==='library'&&<div className="vocab-pagination"><button className="btn btn-ghost btn-sm" disabled={safePage===0} onClick={()=>{setPage(safePage-1);setSelected(null);}} aria-label="Previous page"><ArrowLeft size={16}/></button><span>{safePage+1}/{count}</span><button className="btn btn-ghost btn-sm" disabled={safePage===count-1} onClick={()=>{setPage(safePage+1);setSelected(null);}} aria-label="Next page"><ArrowRight size={16}/></button></div>}</aside>
   {current?<article className="vocab-word-detail"><div className="vocab-detail-top"><span>WORD {position+1} OF {list.length}</span><span>{done?'Practiced':'To practice'}</span></div><div className="vocab-word-title"><h2>{current.text}</h2></div>
   <div className="vocab-detail-block"><h3>1. Meaning &amp; pronunciation</h3><WordDetails key={current.id} item={current} speak={voice.speak} enabled={connected}/></div>
   <div className="vocab-detail-block"><h3>2. Say it aloud</h3>{current.example?<><p>“{current.example}”</p><button className="btn btn-ghost btn-sm" disabled={!voice.supported} onClick={()=>voice.speak(current.example)}><Volume2 size={15}/> Hear example</button></>:<p>Read the example above, if available, then repeat the word at your natural speaking pace.</p>}{voice.pronunciationError&&<p role="alert">{voice.pronunciationError}</p>}{!voice.supported&&<p>Audio pronunciation is unavailable in this browser.</p>}</div>
   <div className="vocab-detail-block"><h3>3. Use it in conversation</h3><p>{current.prompt||'Create a sentence with this word about your own life, then say it naturally.'}</p><button className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Vocabulary · '+current.text,prompt:current.prompt||'Use the word '+current.text+' in a natural sentence and explain what it means.'})}><Mic size={15}/> Record practice</button></div>
   <footer className="vocab-detail-footer"><button className="btn btn-outline btn-sm" disabled={position<=0} onClick={()=>move(-1)}><ArrowLeft size={15}/> Previous</button><button className={'btn '+(done?'btn-outline':'btn-primary')} disabled={!connected||loading||saving} onClick={complete}>{saving?'Saving…':done?'Undo practice':'Mark practiced'}<Check size={16}/></button><button className="btn btn-ghost btn-sm" disabled={position>=list.length-1} onClick={()=>move(1)}>Next<ArrowRight size={15}/></button></footer>
   </article>:<p role="status">No matching words.</p>}
  </div><p className="vocab-clear-source">Vocabulary adapted from the <a href="https://www.newgeneralservicelist.com/" target="_blank" rel="noopener noreferrer">New General Service List</a> (CC BY-SA 4.0) and original curated lessons. Progress is shared with Daily Practice.</p></>}
 </section>;
}
