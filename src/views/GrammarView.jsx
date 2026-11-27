import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Check,Search,Mic,SpellCheck,XCircle,Volume2} from 'lucide-react';
import PageHint from '../components/ui/PageHint.jsx';
import useDailyPractice from '../hooks/useDailyPractice.js';
import {GRAMMAR_EXERCISES,GRAMMAR_CATEGORIES,grammarOptions,dailyGrammar,grammarSummary} from '../config/grammar.js';
import '../styles/grammar.css';

function speak(text){
 if(typeof window==='undefined'||!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return;
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en';window.speechSynthesis.speak(utterance);
}
function Explanation({item,onPractice}){
 return <div className="grammar-explanation">
  <div className="grammar-rule"><strong>Remember the rule</strong><p>{item.explanation}</p></div>
  <div className="grammar-correct"><CheckCircle2 size={17}/><div><small>Say this aloud</small><p>{item.correct}</p></div><button type="button" className="btn btn-ghost btn-square btn-sm" aria-label="Listen to corrected sentence" onClick={()=>speak(item.correct)}><Volume2 size={17}/></button></div>
  <button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Grammar: '+item.category,prompt:'Say this sentence aloud: '+item.correct+' Then make three new sentences using the same rule. '+item.explanation})}><Mic size={15}/> Practice speaking</button>
 </div>;
}
function DailyQuiz({items,answers,ready,saving,onAnswer,onPractice}){
 const [index,setIndex]=useState(()=>Math.max(0,items.findIndex(item=>!answers[item.id]))),[choice,setChoice]=useState(null);
 const currentIndex=Math.min(index,items.length-1),item=items[currentIndex];
 if(!item)return <p>No exercises available.</p>;
 const result=answers[item.id],options=grammarOptions(item);
 function move(next){setIndex(next);setChoice(null);}
 return <div className="grammar-quiz-layout">
  <aside className="grammar-queue"><h2>Today's exercises</h2>{items.map((q,i)=><button type="button" key={q.id} className={'grammar-queue-item '+(i===currentIndex?'is-current':'')} aria-current={i===currentIndex?'step':undefined} onClick={()=>move(i)}><span>{i+1}</span><span>{q.category}</span>{answers[q.id]&&(answers[q.id].correct?<CheckCircle2 size={16} className="text-success"/>:<Check size={16}/>)}</button>)}</aside>
  <article className="grammar-card">
   <div className="grammar-card-meta"><span>{item.category}</span><small>Exercise {currentIndex+1} of {items.length}</small></div>
   <h2>Which sentence is correct for the intended meaning?</h2><p>Choose the standard or internationally clear expression.</p>
   <div className="grammar-options" role="group" aria-label="Choose the correct sentence">{options.map((option,i)=><button key={i} type="button" aria-pressed={result?result.answer===i:choice===i} disabled={Boolean(result)||saving||!ready} className={'grammar-option '+(result?(i===item.correctIndex?'is-correct':result.answer===i?'is-incorrect':''):choice===i?'is-selected':'')} onClick={()=>setChoice(i)}><span className="grammar-option-letter">{i===0?'A':'B'}</span><span>{option}</span>{result&&i===item.correctIndex?<CheckCircle2 size={18}/>:result&&result.answer===i?<XCircle size={18}/>:null}</button>)}</div>
   {!result?<button type="button" className="btn btn-primary grammar-submit" disabled={choice===null||!ready||saving} onClick={()=>onAnswer(item.id,choice)}>{saving?'Saving answer…':'Check answer'}</button>:<><p className={'grammar-result '+(result.correct?'text-success':'text-error')} role="status">{result.correct?'Correct!':'Not quite — review the correction below.'}</p><Explanation item={item} onPractice={onPractice}/></>}
   <footer className="grammar-card-footer"><button type="button" className="btn btn-outline btn-sm" disabled={currentIndex===0||saving} onClick={()=>move(currentIndex-1)}><ArrowLeft size={15}/> Previous</button><button type="button" className="btn btn-primary btn-sm" disabled={currentIndex===items.length-1||saving} onClick={()=>move(currentIndex+1)}>Next exercise <ArrowRight size={15}/></button></footer>
  </article>
 </div>;
}
function MistakeLibrary({onPractice}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[page,setPage]=useState(0);
 const results=useMemo(()=>GRAMMAR_EXERCISES.filter(x=>(category==='all'||x.category===category)&&[x.category,x.correct,x.incorrect,x.explanation].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[query,category]);
 const pages=Math.max(1,Math.ceil(results.length/10)),current=Math.min(page,pages-1);
 return <section className="grammar-library"><div className="grammar-tools"><label><Search size={17}/><input className="input" aria-label="Search grammar mistakes" placeholder="Search mistakes or rules" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label><select className="select select-bordered" aria-label="Grammar category" value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}><option value="all">All categories</option>{GRAMMAR_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div><p className="grammar-muted">{results.length} examples · Select a category or search for a rule.</p>
  {results.slice(current*10,current*10+10).map(item=><article className="grammar-mistake" key={item.id}><small>{item.category}</small><div className="grammar-pair"><div><span><XCircle size={15}/> Avoid in this context</span><p>{item.incorrect}</p></div><div><span><CheckCircle2 size={15}/> Prefer</span><p>{item.correct}</p></div></div><p>{item.explanation}</p><button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Grammar: '+item.category,prompt:'Use this corrected sentence as a model: '+item.correct+' Create three sentences following the same rule. '+item.explanation})}><Mic size={15}/> Speak it</button></article>)}
  {!results.length&&<p role="status">No matching examples. Try another search.</p>}
  <footer className="grammar-card-footer"><button type="button" className="btn btn-outline btn-sm" disabled={current===0} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current+1} of {pages}</span><button type="button" className="btn btn-outline btn-sm" disabled={current+1>=pages} onClick={()=>setPage(current+1)}>Next</button></footer>
 </section>;
}
export default function GrammarView({connected,onPractice,onOpenPlan}){
 const plan=useDailyPractice(connected),{date,goals,progress,loading,saving,error,answerGrammar}=plan;
 const [tab,setTab]=useState('daily');
 const items=dailyGrammar(date,goals.grammar),answers=progress.grammarAnswers||{},summary=grammarSummary(date,goals.grammar,answers);
 return <section className="grammar-page" aria-label="Grammar practice">
  <header className="grammar-header"><div><span><SpellCheck size={17}/> LEARN &amp; SPEAK</span><h1>Daily Grammar</h1><p>Build accurate sentences and avoid common mistakes when speaking.</p></div><button type="button" className="btn btn-outline btn-sm" onClick={onOpenPlan}>Daily goals <ArrowRight size={15}/></button></header>
  <PageHint id="grammar" title="How to practice grammar" steps={['Choose the correct sentence','Read the explanation and repeat the corrected sentence','Use the rule in your own spoken response']}/>
  <div className="grammar-summary"><div><small>Today's progress · {date}</small><strong>{loading?'…':summary.completed} / {goals.grammar}</strong><progress className="progress progress-primary" max={goals.grammar} value={loading?0:summary.completed} aria-label="Grammar exercises completed"/></div><div><small>First-attempt correct</small><strong>{loading?'…':summary.correct} / {loading?'…':summary.completed}</strong><p>Review every mistake; completion is not the same as accuracy.</p></div><div><small>Common mistake library</small><strong>{GRAMMAR_EXERCISES.length}</strong><p>{GRAMMAR_CATEGORIES.length} grammar categories</p></div></div>
  <nav className="grammar-tabs" aria-label="Grammar learning view"><button type="button" className={'btn btn-sm '+(tab==='daily'?'btn-primary':'btn-ghost')} aria-pressed={tab==='daily'} onClick={()=>setTab('daily')}><SpellCheck size={16}/> Daily practice</button><button type="button" className={'btn btn-sm '+(tab==='library'?'btn-primary':'btn-ghost')} aria-pressed={tab==='library'} onClick={()=>setTab('library')}><BookOpen size={16}/> Common mistakes</button></nav>
  {error&&<div role="alert" className="alert alert-warning"><span>{error}</span><button type="button" className="btn btn-outline btn-sm" disabled={saving} onClick={plan.retry}>Retry</button></div>}
  {tab==='daily'?(loading?<p role="status">Loading your grammar progress…</p>:<DailyQuiz key={date+'-'+goals.grammar} items={items} answers={answers} ready={connected&&!loading} saving={saving} onAnswer={answerGrammar} onPractice={onPractice}/>):<MistakeLibrary onPractice={onPractice}/>}
  {tab==='daily'&&summary.completed===goals.grammar&&<p className="grammar-complete" role="status"><CheckCircle2 size={19}/> Daily grammar goal complete. You can review today's answers or explore the mistake library.</p>}
  <p className="grammar-muted">Examples focus on standard and internationally clear English. Regional expressions and informal speech may differ. Answers are saved to your private practice history.</p>
 </section>;
}
