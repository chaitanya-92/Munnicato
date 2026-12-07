import FavouriteButton,{FavouriteHeading} from '../components/ui/FavouriteButton.jsx';
import LessonBrowser from '../components/workspace/LessonBrowser.jsx';
import {AnimatedNavGroup} from '../components/motion/PremiumMotion.jsx';
import {SPOKEN_GRAMMAR} from '../config/dailyTraining.js';
import {ScrollSelectionList,ScrollSelectionRow} from '../components/motion/ScrollSelectionList.jsx';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import {grammarRoute} from '../config/workspaceSubroutes.js';
import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Check,Mic,SpellCheck,XCircle,Volume2} from 'lucide-react';
import SelectControl from '../components/ui/SelectControl.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import InlineError from '../components/ui/InlineError.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import {Panel} from '../components/ui/Panel.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import useDailyPractice from '../hooks/useDailyPractice.js';
import {GRAMMAR_EXERCISES,GRAMMAR_CATEGORIES,grammarOptions,dailyGrammar,grammarSummary} from '../config/grammar.js';
import '../styles/grammar.css';
import '../styles/learning-journey.css';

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
 if(!item)return <EmptyState icon={BookOpen} title="No exercises available"/>;
 const result=answers[item.id],options=grammarOptions(item);
 function move(next){setIndex(next);setChoice(null);}
 return <div className="grammar-quiz-layout">
  <ScrollSelectionList as="aside" className="muni-panel grammar-queue"><SectionHeading title="Today's exercises"/>{items.map((q,i)=><ScrollSelectionRow selected={i===currentIndex} key={q.id} className={'grammar-queue-item '+(i===currentIndex?'is-current':'')} aria-current={i===currentIndex?'step':undefined} onClick={()=>move(i)}><span>{i+1}</span><span>{q.category}</span>{answers[q.id]&&(answers[q.id].correct?<CheckCircle2 size={16} className="text-success"/>:<Check size={16}/>)}</ScrollSelectionRow>)}</ScrollSelectionList>
  <Panel as="article" className="grammar-card">
   <div className="grammar-card-meta studio-fade" key={item.id}><span>{item.category}</span><FavouriteButton kind="grammar-question" item={{...item,options}} title={item.category} compact/><small>Exercise {currentIndex+1} of {items.length}</small></div>
   <SectionHeading title="Which sentence is correct for the intended meaning?" description="Choose the standard or internationally clear expression."/>
   <div className="grammar-options studio-fade" key={item.id} role="group" aria-label="Choose the correct sentence">{options.map((option,i)=><button key={i} type="button" aria-pressed={result?result.answer===i:choice===i} disabled={Boolean(result)||saving||!ready} className={'grammar-option '+(result?(i===item.correctIndex?'is-correct':result.answer===i?'is-incorrect':''):choice===i?'is-selected':'')} onClick={()=>setChoice(i)}><span className="grammar-option-letter">{i===0?'A':'B'}</span><span>{option}</span>{result&&i===item.correctIndex?<CheckCircle2 size={18}/>:result&&result.answer===i?<XCircle size={18}/>:null}</button>)}</div>
   {!result?<AsyncButton className="btn btn-primary grammar-submit" pending={saving} pendingLabel="Saving answer…" disabled={choice===null||!ready} onClick={()=>onAnswer(item.id,choice)}>Check answer</AsyncButton>:<><p className={'grammar-result '+(result.correct?'text-success':'text-error')} role="status">{result.correct?'Correct!':'Not quite — review the correction below.'}</p><Explanation key={item.id} item={item} onPractice={onPractice}/></>}
   <footer className="grammar-card-footer"><button type="button" className="btn btn-outline btn-sm" disabled={currentIndex===0||saving} onClick={()=>move(currentIndex-1)}><ArrowLeft size={15}/> Previous</button><button type="button" className="btn btn-primary btn-sm" disabled={currentIndex===items.length-1||saving} onClick={()=>move(currentIndex+1)}>Next exercise <ArrowRight size={15}/></button></footer>
  </Panel>
 </div>;
}
function MistakeLibrary({onPractice}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[page,setPage]=useState(0),[mode,setMode]=useState('mistakes');
 const results=useMemo(()=>GRAMMAR_EXERCISES.filter(x=>(category==='all'||x.category===category)&&[x.category,x.correct,x.incorrect,x.explanation].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[query,category]);
 const pages=Math.max(1,Math.ceil(results.length/10)),current=Math.min(page,pages-1);
 return <section className="grammar-library grammar-compact-library"><AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="muni-workspace-tabs" ariaLabel="Grammar library views" items={[{value:"mistakes",label:"Common mistakes"},{value:"reference",label:"Spoken grammar reference"}]} value={mode} onChange={setMode}/>{mode==="reference"?<LessonBrowser key="reference" items={SPOKEN_GRAMMAR} getLabel={item=>item.title} label="Grammar rules" renderLesson={g=><article className="grammar-mistake"><FavouriteHeading kind="grammar" item={g}/><p>{g.explanation}</p><div className="grammar-pair"><div><span>Common mistake</span><p>{g.incorrect}</p></div><div><span>Correct</span><p>{g.correct}</p></div></div><div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>speak(g.correct)}><Volume2 size={15}/> Hear sentence</button><button className="btn btn-primary btn-sm" onClick={()=>onPractice({mode:"free",label:g.title,prompt:g.challenge+" Reference: "+g.correct})}><Mic size={15}/> Practise aloud</button></div></article>}/>:<><div className="grammar-tools"><SearchField label="Search grammar mistakes" placeholder="Search mistakes or rules" value={query} onChange={value=>{setQuery(value);setPage(0);}}/><SelectControl label="Grammar category" value={category} options={[{value:"all",label:"All categories"},...GRAMMAR_CATEGORIES.map(value=>({value,label:value}))]} onChange={value=>{setCategory(value);setPage(0);}}/></div><p className="grammar-muted">{results.length} examples · Select a category or search for a rule.</p>
  {results.length>0&&<LessonBrowser key={current+":"+category+":"+query} items={results.slice(current*10,current*10+10)} start={current*10} getLabel={item=>item.category} getMeta={item=>item.correct} label="Grammar examples" pagination={<><button type="button" className="btn btn-ghost btn-sm" disabled={current===0} onClick={()=>setPage(current-1)} aria-label="Previous page"><ArrowLeft size={15}/></button><span>{current+1} / {pages}</span><button type="button" className="btn btn-ghost btn-sm" disabled={current+1>=pages} onClick={()=>setPage(current+1)} aria-label="Next page"><ArrowRight size={15}/></button></>} renderLesson={item=><Panel as="article" className="grammar-mistake" key={item.id}><FavouriteHeading kind="grammar-question" item={{...item,options:grammarOptions(item)}} title={item.category} as="h3"/><div className="grammar-pair"><div><span><XCircle size={15}/> Avoid in this context</span><p>{item.incorrect}</p></div><div><span><CheckCircle2 size={15}/> Prefer</span><p>{item.correct}</p></div></div><p>{item.explanation}</p><button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Grammar: '+item.category,prompt:'Use this corrected sentence as a model: '+item.correct+' Create three sentences following the same rule. '+item.explanation})}><Mic size={15}/> Speak it</button></Panel>}/>}
  {!results.length&&<EmptyState icon={BookOpen} title="No matching examples" description="Try another search or category."/>}
  </>}
 </section>;
}
export default function GrammarView({connected,onPractice,onOpenPlan,routeSelection,onRouteChange}){
 const plan=useDailyPractice(connected),{date,goals,progress,loading,saving,error,answerGrammar}=plan;
 const [localTab,setTab]=useState('daily');
 const tab=routeSelection?routeSelection.tab||'daily':localTab;
 const chooseTab=value=>onRouteChange?onRouteChange(grammarRoute(value)):setTab(value);
 const items=dailyGrammar(date,goals.grammar),answers=progress.grammarAnswers||{},summary=grammarSummary(date,goals.grammar,answers);
 return <section className={"grammar-page"+(tab==="library"?" grammar-browser-page":"")} aria-label="Grammar practice">
  <WorkspacePageHeader className="grammar-header" title="Grammar" description="Build accurate sentences and avoid common mistakes when speaking." actions={<><WorkspaceCount label="exercises today" value={(loading?"…":summary.completed)+" / "+goals.grammar}/><button type="button" className="btn btn-outline btn-sm" onClick={onOpenPlan}>Daily goals <ArrowRight size={15}/></button></>}/>
  <PageHint autoOpen={false} id="grammar" title="How to practice grammar" steps={['Choose the correct sentence','Read the explanation and repeat the corrected sentence','Use the rule in your own spoken response']}/>
  <div className="muni-workspace-tab-row">  <AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="grammar-tabs muni-workspace-tabs" ariaLabel="Grammar learning view" items={[{value:"daily",label:"Daily practice",icon:SpellCheck},{value:"library",label:"Common mistakes",icon:BookOpen}]} value={tab} onChange={chooseTab}/><div className="muni-workspace-counts"><WorkspaceCount label="first-attempt correct" value={(loading?"…":summary.correct)+" / "+(loading?"…":summary.completed)} detail="Completion is not the same as accuracy."/><WorkspaceCount label="library exercises" value={GRAMMAR_EXERCISES.length} detail={GRAMMAR_CATEGORIES.length+" grammar categories"}/></div></div>
  <InlineError message={error} onRetry={saving?undefined:plan.retry}/>
  {tab==='daily'?(loading?<ProductLoader variant="panel" label="Loading your grammar progress"/>:<DailyQuiz key={date+'-'+goals.grammar} items={items} answers={answers} ready={plan.ready} saving={saving} onAnswer={answerGrammar} onPractice={onPractice}/>):<MistakeLibrary onPractice={onPractice}/>}
  {tab==='daily'&&summary.completed===goals.grammar&&<p className="grammar-complete" role="status"><CheckCircle2 size={19}/> Daily grammar goal complete. You can review today's answers or explore the mistake library.</p>}
  <p className="grammar-muted">Examples focus on standard and internationally clear English. Regional expressions and informal speech may differ. Answers are saved to your private practice history.</p>
 </section>;
}
