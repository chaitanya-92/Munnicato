import FavouriteButton,{FavouriteHeading} from '../components/ui/FavouriteButton.jsx';
import ContextExamples from '../components/ui/ContextExamples.jsx';
import {AnimatedNavGroup} from '../components/motion/PremiumMotion.jsx';
import {ScrollSelectionList,ScrollSelectionRow} from '../components/motion/ScrollSelectionList.jsx';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import {vocabularyRoute} from '../config/workspaceSubroutes.js';
import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,ExternalLink,Mic,Volume2} from 'lucide-react';
import useDailyPractice from '../hooks/useDailyPractice.js';
import useVocabularySpeech from '../features/vocabulary/useVocabularySpeech.js';
import WordDetails from '../features/vocabulary/WordDetails.jsx';
import ConversationToolkit from '../features/vocabulary/ConversationToolkit.jsx';
import WordCombinations from '../features/vocabulary/WordCombinations.jsx';
import {WORD_COMBINATIONS} from '../config/wordCombinations.js';
import SearchField from '../components/ui/SearchField.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import { VOCABULARY_LIBRARY,vocabularyForDay } from '../config/vocabularyLibrary.js';
import '../styles/clear-learning.css';

export default function VocabularyView({connected,onPractice,onOpenPlan,routeSelection,onRouteChange,spokenPractice=false}){
 const plan=useDailyPractice(connected);
 const {date,goals,progress,loading,saving,error,mark}=plan;
 const voice=useVocabularySpeech();
 const [localTab,setTab]=useState('today'),[selected,setSelected]=useState(null),[page,setPage]=useState(0),[recall,setRecall]=useState(null),[query,setQuery]=useState('');
 const tab=routeSelection?routeSelection.tab||'today':localTab;
 const daily=useMemo(()=>vocabularyForDay(date,goals.words,spokenPractice),[date,goals.words,spokenPractice]);
 const learned=new Set(progress.words.map(w=>w.toLowerCase()));
 const matches=useMemo(()=>{const term=query.trim().toLowerCase();return term?VOCABULARY_LIBRARY.filter(word=>[word.text,word.id,word.meaning].some(value=>String(value||'').toLowerCase().includes(term))):VOCABULARY_LIBRARY;},[query]);
 const count=Math.max(1,Math.ceil(matches.length/20)),safePage=Math.min(page,count-1);
 const list=tab==='today'?daily:matches.slice(safePage*20,safePage*20+20);
 const current=list.find(item=>item.id===selected)||list.find(item=>tab==='library'&&query.trim()&&item.text.toLowerCase()===query.trim().toLowerCase())||list.find(item=>!learned.has(item.id))||list[0];
 const position=list.findIndex(item=>item.id===current?.id);
 useEffect(()=>{setSelected(null);setPage(0);},[date]);
 const move=offset=>{const target=list[position+offset];if(target)setSelected(target.id);};
 useEffect(()=>{setSelected(null);setPage(0);setQuery('');setRecall(null);},[tab]);
 const chooseTab=value=>{if(onRouteChange)onRouteChange(vocabularyRoute(value));else setTab(value);};
 const done=current&&learned.has(current.id);
 async function complete(){if(!current)return;const ok=await mark('words',current.id,!done);if(ok&&!done&&position<list.length-1)setSelected(list[position+1].id);}
 return <section className={"vocab-clear"+(["today","library"].includes(tab)?" vocab-learning-workspace":" vocab-phrase-workspace")} aria-label="Daily vocabulary">
  <WorkspacePageHeader className="vocab-clear-heading" title={tab==='toolkit'?'Conversation Toolkit':tab==='combinations'?'Word Combinations':'Vocabulary'} description={tab==='toolkit'?'Learn natural expressions for everyday and professional conversations.':tab==='combinations'?'Learn natural word partnerships and practise the whole expression in context.':'Build practical vocabulary for everyday and professional communication.'} actions={<>{["today","library"].includes(tab)&&<WorkspaceCount label="words today" value={(loading?"…":learned.size)+" / "+goals.words} detail="Daily vocabulary practice"/>}<button className="btn btn-outline btn-sm" onClick={onOpenPlan}>Daily goals<ArrowRight size={15}/></button></>}/>

  <div className="vocab-clear-toolbar"><AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="vocab-clear-tabs muni-workspace-tabs" ariaLabel="Vocabulary view" items={[['today',"Today's words"],['library','Full library ('+VOCABULARY_LIBRARY.length.toLocaleString()+')'],['combinations','Word combinations ('+WORD_COMBINATIONS.length+')'],['toolkit','Conversation Toolkit']].map(([value,label])=>({value,label}))} value={tab} onChange={chooseTab}/></div>
  {error&&<div className="alert alert-warning" role="alert"><span>{error}</span><button className="btn btn-outline btn-sm" onClick={plan.retry} disabled={saving}>Retry</button></div>}
  {tab==='toolkit'?<ConversationToolkit routeSelection={routeSelection} onRouteChange={onRouteChange} plan={plan} connected={connected} voice={voice} spokenPractice={spokenPractice} onPractice={onPractice}/>:tab==='combinations'?<WordCombinations voice={voice} onPractice={onPractice}/>:<>
  {tab==='library'&&<SearchField label="Search vocabulary" placeholder="Search words or meanings" value={query} onChange={value=>{setQuery(value);setPage(0);setSelected(null);setRecall(null);}}/>}
  <div className="vocab-clear-grid">
   <aside className="vocab-word-list vocab-word-list-shell" aria-label={tab==='today'?"Today's word list":'Vocabulary library'}><h2>{tab==='today'?'Your word list':matches.length.toLocaleString()+' useful words'}</h2><ScrollSelectionList className="vocab-word-rows">{list.map((word,i)=><ScrollSelectionRow selected={current?.id===word.id} key={word.id} aria-current={current?.id===word.id?'true':undefined} className={current?.id===word.id?'is-current':''} onClick={()=>setSelected(word.id)}><span className="vocab-word-number">{(tab==='library'?safePage*20:0)+i+1}</span><strong>{word.text}</strong>{learned.has(word.id)&&<Check size={15}/>}</ScrollSelectionRow>)}</ScrollSelectionList>{tab==='library'&&<div className="vocab-pagination"><button className="btn btn-ghost btn-sm" disabled={safePage===0} onClick={()=>{setPage(safePage-1);setSelected(null);}} aria-label="Previous page"><ArrowLeft size={16}/></button><span>{safePage+1}/{count}</span><button className="btn btn-ghost btn-sm" disabled={safePage===count-1} onClick={()=>{setPage(safePage+1);setSelected(null);}} aria-label="Next page"><ArrowRight size={16}/></button></div>}</aside>
   {current?<article className="vocab-word-detail"><div className="vocab-detail-top"><span>WORD {position+1} OF {list.length}</span><span>{done?'Practiced':'To practice'}</span></div><div className="vocab-word-title"><h2 className="studio-fade" key={current.id}>{current.text}</h2><FavouriteButton kind="word" item={current} compact/><button type="button" className="btn btn-outline btn-sm" aria-pressed={recall===current.id} onClick={()=>setRecall(recall===current.id?null:current.id)}>{recall===current.id?"Reveal lesson":"Recall meaning"}</button></div>
   <div className="vocab-detail-content" key={current.id}>{recall===current.id?<div className="vocab-detail-block studio-reveal"><h3>Recall before reviewing</h3><p>Explain the meaning of “{current.text}” without looking. Say one original sentence aloud, then reveal the lesson and compare.</p><button type="button" className="btn btn-primary btn-sm" onClick={()=>setRecall(null)}>Reveal meaning and example</button></div>:<><div className="vocab-detail-block studio-reveal"><h3>1. Meaning &amp; pronunciation</h3><WordDetails key={current.id} item={current} speak={voice.speak} enabled={connected}/>{current.note&&<p><strong>Usage note:</strong> {current.note}</p>}</div>
   <div className="vocab-detail-block"><h3>2. Say it aloud</h3><ContextExamples item={current} kind="word" onSpeak={voice.speak} disabled={!voice.supported}/>{voice.pronunciationError&&<p role="alert">{voice.pronunciationError}</p>}{!voice.supported&&<p>Audio pronunciation is unavailable in this browser.</p>}</div>
   <div className="vocab-detail-block"><h3>3. Use it in conversation</h3><p>{current.prompt||'Create a sentence with this word about your own life, then say it naturally.'}</p><button className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Vocabulary · '+current.text,prompt:current.prompt||'Use the word '+current.text+' in a natural sentence and explain what it means.'})}><Mic size={15}/> Record practice</button></div></>}</div>
   <footer className="vocab-detail-footer"><button className="btn btn-outline btn-sm" disabled={position<=0} onClick={()=>move(-1)}><ArrowLeft size={15}/> Previous</button><button className={'btn '+(done?'btn-outline':'btn-primary')} disabled={!plan.ready||saving||recall===current.id} onClick={complete}>{saving?'Saving…':done?'Undo practice':'Mark practiced'}<Check size={16}/></button><button className="btn btn-ghost btn-sm" disabled={position>=list.length-1} onClick={()=>move(1)}>Next<ArrowRight size={15}/></button></footer>
   </article>:<p role="status">No matching words.</p>}
  </div></>}
  {tab==='toolkit'?<PageHint autoOpen={false} placement="inline" id="conversation-toolkit" title="How to practice expressions" steps={['Choose a situation or today’s phrases','Listen and repeat the expression','Use it in context and mark practiced']}/>:tab==='combinations'?<PageHint autoOpen={false} placement="inline" id="vocabulary-combinations" title="How to use words together" steps={['Learn the whole expression and its meaning','Listen and repeat the phrase in a sentence','Use it in your own spoken response']}/>:<PageHint autoOpen={false} placement="inline" id="vocabulary" title="How to learn a word" steps={['Read its meaning and examples','Listen to the pronunciation, then repeat','Use it in a sentence and mark practiced']}/>}
 </section>;
}
