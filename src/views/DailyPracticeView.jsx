import {AnimatedNavGroup} from '../components/motion/PremiumMotion.jsx';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import React,{useDeferredValue,useMemo,useState} from 'react';
import { Video,BookOpen,MessageCircleQuestion,AudioLines,Check,ArrowRight,SlidersHorizontal,Quote,Volume2,ExternalLink,ChevronLeft,ChevronRight,SpellCheck } from 'lucide-react';
import AppModal from '../components/AppModal.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import WordDetails from '../features/vocabulary/WordDetails.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import SelectControl from '../components/ui/SelectControl.jsx';
import useDailyPractice from '../hooks/useDailyPractice.js';
import { DEFAULT_GOALS,GOAL_LIMITS,dailySelection } from '../config/dailyPractice.js';
import {dailyRoutine} from '../config/dailyRoutine.js';
import { VOCABULARY_LIBRARY,vocabularyForDay } from '../config/vocabularyLibrary.js';
import questions from '../data/conversation-questions.json';
import {CONVERSATION_EXPRESSIONS as phrases,dailyExpressions} from '../config/conversationToolkit.js';
import '../styles/daily-practice.css';
import '../styles/clear-learning.css';
const vocabulary=VOCABULARY_LIBRARY;
const LIBRARY={questions,words:vocabulary,phrases};
const LABELS={questions:'Questions',words:'Vocabulary',phrases:'Conversation phrases'};
const GOAL_LABELS={videos:'Five-minute videos',questions:'Questions to read aloud',words:'Words to learn',phrases:'Conversation phrases',mouthMinutes:'Mouth gym minutes',grammar:'Grammar exercises'};
function GoalsDialog({goals,saving,onClose,onSave}){
 const [draft,setDraft]=useState(goals);
 return <AppModal label="Customize daily goals" onClose={onClose} locked={saving} className="daily-goal-modal max-w-lg"><h2>Customize your daily goals</h2><p>Choose a routine that fits your day. You can change these targets any time.</p>
 {Object.entries(GOAL_LIMITS).map(([key,[min,max]])=><label key={key} className="daily-goal-field"><span>{GOAL_LABELS[key]}</span><input type="number" className="input input-bordered" min={min} max={max} value={draft[key]} onChange={e=>setDraft(old=>({...old,[key]:e.target.value===''?'':Number(e.target.value)}))}/></label>)}
 <footer><button className="btn btn-ghost" disabled={saving} onClick={()=>setDraft({...DEFAULT_GOALS})}>Restore defaults</button><button className="btn btn-primary" disabled={saving||Object.entries(GOAL_LIMITS).some(([k,[min,max]])=>!Number.isInteger(draft[k])||draft[k]<min||draft[k]>max)} onClick={async()=>{if(await onSave(draft))onClose();}}>{saving?'Saving…':'Save goals'}</button></footer><button className="btn btn-ghost btn-sm" disabled={saving} onClick={onClose}>Cancel</button></AppModal>;
}
function ProgressCard({step,icon:Icon,label,value,target,detail,onClick,action,task,saving,onSkip}){
 return <article className="daily-progress-card"><div><span className="daily-step-number">{step}</span><Icon size={19}/><span>{label}</span><WorkspaceCount label="" value={value+" / "+target}/></div><p>{detail}</p><div className="daily-item-actions">{task?.skipped?<button className="btn btn-outline btn-sm" disabled={saving} onClick={()=>onSkip(false)}>Resume goal</button>:<>{action&&<button className="btn btn-outline btn-sm" onClick={onClick}>{action}<ArrowRight size={14}/></button>}{task&&!task.done&&<button className="btn btn-ghost btn-sm" disabled={saving} onClick={()=>onSkip(true)}>Skip today</button>}</>}</div>{task?.skipped&&<small>Skipped · not counted as completed</small>}</article>;
}
function speak(text){if(typeof window!=='undefined'&&'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined'){window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replaceAll('…',''));u.lang='en';window.speechSynthesis.speak(u);}}
function LearningList({kind,items,progress,mark,saving,onPractice}){
 return <div className="daily-learning-list">{items.map(item=>{const done=progress.includes(item.id);return <article key={item.id}><div><span className="daily-item-category">{item.category}</span><h3>{item.text}</h3>{kind==='words'?<WordDetails key={item.id} item={item} speak={speak} compact/>:item.example&&<>{kind==='phrases'&&item.context&&<p>{item.context}</p>}<p>{item.example}</p></>}</div><div className="daily-item-actions">{kind!=='words'&&<button className="btn btn-ghost btn-sm btn-square" type="button" onClick={()=>speak(item.example||item.text)} aria-label={'Hear '+item.text}><Volume2 size={17}/></button>}{kind!=='words'&&<button className="btn btn-ghost btn-sm" onClick={()=>onPractice({mode:'impromptu',label:item.category,prompt:kind==='questions'?'Ask this question aloud, then answer it naturally: '+item.text:'Use this expression in context: '+item.text+' Situation: '+(item.context||'Everyday conversation')+' Example: '+item.example})}>Practice</button>}<button className={'btn btn-sm '+(done?'btn-outline':'btn-primary')} aria-pressed={done} aria-label={(done?'Undo ':'Mark learned ')+item.text} disabled={saving} onClick={()=>mark(kind,item.id,!done)}>{done?<><Check size={14}/> Done</>:'Mark learned'}</button></div></article>;})}</div>;
}
export default function DailyPracticeView({connected,records=[],loadingRecords,libraryError,refreshRecords,initialKind,navigate,onPractice}){
 const plan=useDailyPractice(connected);
 const {date,goals,progress,loading,saving,error,mark}=plan;
 const [tab,setTab]=useState(initialKind?'library':'today'),[kind,setKind]=useState(initialKind&&LIBRARY[initialKind]?initialKind:'questions'),[query,setQuery]=useState(''),[category,setCategory]=useState('all'),[page,setPage]=useState(0),[edit,setEdit]=useState(false);
 const deferred=useDeferredValue(query.trim().toLowerCase());

 const categories=useMemo(()=>[...new Set(LIBRARY[kind].map(item=>item.category))],[kind]);
 const matches=useMemo(()=>LIBRARY[kind].filter(item=>(category==='all'||item.category===category)&&(item.text+' '+item.category+' '+(item.example||'')).toLowerCase().includes(deferred)),[kind,category,deferred]);
 const index=Math.min(page,Math.max(0,Math.ceil(matches.length/20)-1));
 const selection=kind==='words'?vocabularyForDay(date,goals.words):kind==='phrases'?dailyExpressions(date,goals.phrases):dailySelection(LIBRARY[kind],date,goals[kind],10);
 const items=tab==='today'?selection:matches.slice(index*20,index*20+20);
 const chooseKind=value=>{setKind(value);setQuery('');setCategory('all');setPage(0);};
 const chooseLearning=value=>{chooseKind(value);setTab('today');document.getElementById('daily-learning-content')?.scrollIntoView({block:'start'});};
 const ready=plan.ready&&!saving;
 const {video,grammar,completed,skipped,tasks,next}=dailyRoutine({date,goals,progress,records,recordingsAvailable:!loadingRecords&&!libraryError});
 const goalState=id=>({task:tasks.find(t=>t.id===id),saving:!ready,onSkip:skip=>plan.setGoalSkipped(id,skip)});
 const startNext=()=>{if(!next)return;if(['words','questions','phrases'].includes(next.id))chooseLearning(next.id);else navigate(next.route);};
 return <section className="daily-practice-page" aria-label="Daily practice plan">
 <WorkspacePageHeader className="daily-practice-heading" title="Extra Practice" description={date+' · Your optional daily training targets.'} actions={<><WorkspaceCount label="daily goals completed" value={(loading?"…":completed)+" / 6"}/><button className="btn btn-outline" disabled={!ready} onClick={()=>setEdit(true)}><SlidersHorizontal size={16}/> Customize goals</button></>}/>
 <div className="daily-journey-link"><button type="button" className="btn btn-outline btn-sm" onClick={()=>navigate('daily-plan')}>Return to daily training →</button><p>These optional targets are separate from your personalized daily training.</p></div>
 <PageHint id="daily-plan" title="How to use your daily plan" steps={['Set your daily targets','Complete the suggested speaking and learning tasks','Track your progress as you save recordings or mark learning complete']}/>
 {error&&<div role="alert" className="alert alert-warning"><span>{error}</span><button className="btn btn-outline btn-sm" onClick={plan.retry} disabled={saving}>Retry</button></div>}
 {libraryError&&<div role="alert" className="alert alert-warning"><span>Recording progress could not be refreshed.</span><button className="btn btn-outline btn-sm" onClick={refreshRecords}>Retry recordings</button></div>}
 {ready&&!error&&!loadingRecords&&!libraryError&&<div className="daily-next-task"><div><h2>{next?'Next suggested activity':skipped?"Today’s optional practice reviewed":'Daily goals complete'}</h2><p>{next?next.label+' · '+next.count+' of '+next.target+' completed':skipped?completed+' completed · '+skipped+' skipped. You can resume any goal today.':'You have completed all six daily targets.'}</p></div>{next&&<button className="btn btn-primary" onClick={startNext}>Continue practice <ArrowRight size={16}/></button>}</div>}
 {loading?<ProductLoader variant="panel" label="Loading daily progress"/>:<div className="daily-progress-grid">
 <ProgressCard {...goalState('mouthMinutes')} step={1} icon={AudioLines} label="Mouth gym" value={progress.mouthMinutes} target={goals.mouthMinutes} detail="Guided training and manually logged minutes" action="Open pronunciation" onClick={()=>navigate('pronunciation-gym')}/>
 <ProgressCard {...goalState('words')} step={2} icon={BookOpen} label="Vocabulary" value={progress.words.length} target={goals.words} detail="Understand, say and use new words." action="Start vocabulary" onClick={()=>chooseLearning('words')}/>
 <ProgressCard {...goalState('grammar')} step={3} icon={SpellCheck} label="Grammar" value={grammar.completed} target={goals.grammar} detail={grammar.correct+' correct on first attempt · learn from mistakes'} action="Practice grammar" onClick={()=>navigate('grammar')}/>
 <ProgressCard {...goalState('phrases')} step={4} icon={Quote} label="Conversation phrases" value={progress.phrases.length} target={goals.phrases} detail="Start, connect and respond naturally." action="Practice phrases" onClick={()=>chooseLearning('phrases')}/>
 <ProgressCard {...goalState('questions')} step={5} icon={MessageCircleQuestion} label="Questions" value={progress.questions.length} target={goals.questions} detail="Read aloud and practice asking." action="Start questions" onClick={()=>chooseLearning('questions')}/>
 <ProgressCard {...goalState('videos')} step={6} icon={Video} label="Five-minute videos" value={loadingRecords?'…':libraryError?'—':video.complete} target={goals.videos} detail={loadingRecords?'Loading saved recordings…':libraryError?'Recording count unavailable':Math.floor(video.seconds/60)+' min recorded · '+video.total+' videos saved'} action="Record video" onClick={()=>navigate('studio')}/>
 </div>}
 <section className="daily-mouth-log"><div><h2>Mouth movement &amp; vocal projection</h2><p>Practice clear articulation at a comfortable volume. Guided routine stages log minutes automatically when you confirm completion. Only manually log additional practice.</p></div><div className="daily-mouth-actions"><button className="btn btn-outline btn-sm" disabled={!ready} onClick={()=>plan.setMouth(Math.min(120,progress.mouthMinutes+5))}>Log 5 min</button><button className="btn btn-outline btn-sm" disabled={!ready} onClick={()=>plan.setMouth(Math.min(120,progress.mouthMinutes+10))}>Log 10 min</button><button className="btn btn-ghost btn-sm" disabled={!ready||!progress.mouthMinutes} onClick={()=>plan.setMouth(0)}>Reset log</button></div></section>
 <section id="daily-learning-content" className="daily-learning-panel">
 <header><div><h2>Learn &amp; speak</h2><p>Daily suggestions or the full learning library.</p></div><AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="daily-segments muni-workspace-tabs" ariaLabel="Learning view" items={[{value:"today",label:"Today"},{value:"library",label:"Full library"}]} value={tab} onChange={value=>{setTab(value);setPage(0);}}/></header>
 <AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="daily-library-tabs muni-workspace-tabs" ariaLabel="Learning categories" items={Object.keys(LIBRARY).map(value=>({value,label:<>{LABELS[value]} <span>{LIBRARY[value].length.toLocaleString()}</span></>} ))} value={kind} onChange={chooseKind}/>
 {tab==='library'&&<div className="daily-library-tools"><input className="input input-bordered w-full" placeholder={'Search '+LABELS[kind].toLowerCase()} aria-label={'Search '+LABELS[kind].toLowerCase()} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/><SelectControl label="Library category" options={[{value:'all',label:'All categories'},...categories.map(value=>({value,label:value}))]} value={category} onChange={v=>{setCategory(v);setPage(0);}}/></div>}
 <p className="daily-list-note">{tab==='today'?items.length+' suggestions for today':matches.length+' matching items'} · Mark learned after saying each aloud. {kind==='words'?'Read the meaning and pronunciation before marking a word learned.':''}</p>
 <LearningList kind={kind} items={items} progress={progress[kind]} mark={mark} saving={!ready} onPractice={onPractice}/>
 {!items.length&&<p role="status">No matching items.</p>}
 {tab==='library'&&<footer className="daily-pagination"><button className="btn btn-outline btn-sm" disabled={index===0} onClick={()=>setPage(index-1)}><ChevronLeft size={15}/> Previous</button><span>Page {index+1} of {Math.max(1,Math.ceil(matches.length/20))}</span><button className="btn btn-outline btn-sm" disabled={(index+1)*20>=matches.length} onClick={()=>setPage(index+1)}>Next<ChevronRight size={15}/></button></footer>}
 
 </section>
 {edit&&<GoalsDialog goals={goals} saving={saving} onClose={()=>setEdit(false)} onSave={plan.saveGoals}/>}
 </section>;
}
