import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import ContextExamples from '../../components/ui/ContextExamples.jsx';
import LessonBrowser from '../../components/workspace/LessonBrowser.jsx';
import {AnimatedNavGroup} from '../../components/motion/PremiumMotion.jsx';
import {toolkitRoute} from '../../config/workspaceSubroutes.js';
import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,Mic,Volume2} from 'lucide-react';
import {WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {Panel} from '../../components/ui/Panel.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import SearchField from '../../components/ui/SearchField.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import ProductLoader from '../../components/ui/ProductLoader.jsx';
import {CONVERSATION_EXPRESSIONS,TOOLKIT_SECTIONS,dailyExpressions,filterExpressions,similarExpressions,PHRASE_ALTERNATIVES,responseQuiz,validExpressionId} from '../../config/conversationToolkit.js';
import '../../styles/conversation-toolkit.css';
const opts=values=>values.map(value=>({value,label:value}));
function ExpressionCard({item,plan,voice,onPractice,connected}){
 const done=plan.progress.phrases.includes(item.id),similar=similarExpressions(item);
 return <Panel as="article" className="toolkit-card">
  <div className="toolkit-card-heading"><div><small>{item.category} · {item.register}</small><FavouriteHeading kind="expression" item={item} as="h3"/></div><button type="button" className="btn btn-outline btn-sm" disabled={!voice.supported} aria-label={'Listen to '+item.text} onClick={()=>voice.speak(item.text)}><Volume2 size={15}/> Listen</button></div>
  <p>{item.meaning}</p><div className="toolkit-example"><small>{item.section==='Quick responses'&&item.id.startsWith('ct-')?'Other person says':'When to use it'}</small><p>{item.context}</p></div><ContextExamples item={item} kind="expression" onSpeak={voice.speak} disabled={!voice.supported}/>
  {similar.length>0&&<div className="toolkit-alternatives"><small>Related expressions (choose for context)</small><p>{similar.map(x=>x.text).join(' · ')}</p></div>}
  {item.note&&<p><strong>Usage note:</strong> {item.note}</p>}<p className="toolkit-challenge">{item.challenge}</p>
  <div className="toolkit-actions"><button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Conversation · '+item.text,prompt:item.context+' Use "'+item.text+'" in a natural response. '+item.challenge})}><Mic size={15}/> Practice speaking</button><AsyncButton className={'btn btn-sm '+(done?'btn-outline':'btn-primary')} disabled={!connected||!plan.ready||plan.saving} aria-pressed={done} onClick={()=>plan.mark('phrases',item.id,!done)}>{done?<><Check size={15}/> Practiced · Undo</>:'Mark practiced'}</AsyncButton></div>
 </Panel>;
}
function ResponsePractice({voice,plan,connected,onPractice}){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState(null);
 const {correct,options,total}=responseQuiz(index),checked=answer!==null,success=answer===correct.id;
 return <Panel className="toolkit-card"><SectionHeading title="Quick response practice" description="Choose the response that matches the stated conversational intention."/>
  <div className="toolkit-example"><small>Other person says</small><p>{correct.context}</p><small>Your goal</small><p>{correct.meaning}</p></div>
  <div className="toolkit-quiz-options" role="group" aria-label="Choose a response">{options.map(item=><button type="button" key={item.id} disabled={checked} className={'btn btn-outline '+(checked&&item.id===correct.id?'toolkit-correct':checked&&answer===item.id?'toolkit-incorrect':'')} aria-pressed={answer===item.id} onClick={()=>setAnswer(item.id)}>{item.text}</button>)}</div>
  {checked&&<><p role="status" className={success?'text-success':'text-error'}>{success?'Correct — this matches the intended response.':'A better match for this intention is: '+correct.text}</p><ExpressionCard item={correct} plan={plan} voice={voice} connected={connected} onPractice={onPractice}/></>}
  <div className="toolkit-actions"><button type="button" className="btn btn-outline btn-sm" disabled={!checked} onClick={()=>setAnswer(null)}>Try again</button><button type="button" className="btn btn-primary btn-sm" onClick={()=>{setIndex(i=>i+1);setAnswer(null);}}>Next situation <ArrowRight size={15}/></button><small>Situation {index%total+1} of {total} · different reference answers on later rounds</small></div>
 </Panel>;
}
export default function ConversationToolkit({plan,connected,voice,onPractice,routeSelection,onRouteChange,spokenPractice=false}){
 const [localMode,setMode]=useState('today'),[localSection,setSection]=useState('all'),[category,setCategory]=useState('all'),[register,setRegister]=useState('all'),[query,setQuery]=useState(''),[page,setPage]=useState(0);
 const mode=routeSelection?routeSelection.mode||'today':localMode,section=routeSelection?routeSelection.section||'all':localSection;
 useEffect(()=>{setCategory('all');setQuery('');setPage(0);},[section]);
 const categories=useMemo(()=>[...new Set(filterExpressions({section}).map(x=>x.category))],[section]);
 const matches=useMemo(()=>filterExpressions({section,category,register,query}),[section,category,register,query]);
 const pages=Math.max(1,Math.ceil(matches.length/10)),current=Math.min(page,pages-1);
 const today=dailyExpressions(plan.date,plan.goals.phrases,spokenPractice),practiced=plan.progress.phrases.filter(validExpressionId).length;
 const chooseSection=value=>{if(onRouteChange)onRouteChange(toolkitRoute('library',value));else setSection(value);setCategory('all');setPage(0);};
 const chooseMode=value=>{if(onRouteChange)onRouteChange(toolkitRoute(value));else setMode(value);setPage(0);};
 const rows=mode==='today'?today:matches.slice(current*10,current*10+10);
 return <Panel as="section" className="toolkit-library" aria-label="Conversation Toolkit">
 <div className="muni-workspace-tab-row"> <AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="toolkit-actions muni-workspace-tabs" ariaLabel="Conversation Toolkit view" items={[['today',"Today's phrases"],['library','Full expression library'],['quiz','Response practice'],['alternatives','Phrase alternatives']].map(([value,label])=>({value,label}))} value={mode} onChange={chooseMode}/><div className="muni-workspace-counts"><WorkspaceCount label="phrases today" value={(plan.loading?"…":practiced)+" / "+plan.goals.phrases}/><WorkspaceCount label="expressions" value={CONVERSATION_EXPRESSIONS.length} detail={CONVERSATION_EXPRESSIONS.filter(x=>x.section==="Quick responses").length+" quick responses"}/></div></div>
 <InlineError message={voice.pronunciationError}/>
 {!voice.supported&&<p className="vocab-clear-source">Reference audio is unavailable in this browser.</p>}
 {mode==='quiz'?<div className="toolkit-quiz-scroll"><ResponsePractice voice={voice} plan={plan} connected={connected} onPractice={onPractice}/></div>:mode==='alternatives'?<LessonBrowser key="alternatives" items={PHRASE_ALTERNATIVES} getId={item=>item.original} getLabel={item=>item.original} getMeta={item=>item.purpose} label="Phrase alternatives" renderLesson={item=><Panel as="article" key={item.original} className="toolkit-card"><small>{item.purpose}</small><FavouriteHeading kind="expression" item={{...item,text:item.original,meaning:item.purpose,example:item.alternatives.join(' · ')}} as="h3" title={item.original}/><p>{item.alternatives.join(' · ')}</p><p>{item.note}</p><button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Phrase alternatives',prompt:'Express the same idea using two appropriate alternatives to '+item.original+': '+item.alternatives.join(', ')+'. '+item.note})}><Mic size={15}/> Practice alternatives</button></Panel>}/>:<>
 {mode==='library'&&<><div className="toolkit-filters"><SearchField label="Search expressions" placeholder="Search phrases, meanings or situations" value={query} onChange={value=>{setQuery(value);setPage(0);}}/><SelectControl label="Expression section" value={section} options={[{value:'all',label:'All sections'},...opts(TOOLKIT_SECTIONS)]} onChange={chooseSection}/><SelectControl label="Expression category" value={category} options={[{value:'all',label:'All categories'},...opts(categories)]} onChange={value=>{setCategory(value);setPage(0);}}/><SelectControl label="Formality" value={register} options={[{value:'all',label:'Any formality'},...opts(['Neutral','Casual','Professional','Conversational'])]} onChange={value=>{setRegister(value);setPage(0);}}/></div><p className="vocab-clear-source">{matches.length} matching expressions</p></>}
 {plan.loading&&mode==='today'?<ProductLoader variant="inline" label="Loading phrase progress"/>:!rows.length?<EmptyState icon={BookOpen} title="No matching expressions" description="Try another category or search."/>:<LessonBrowser key={mode+":"+section+":"+category+":"+register+":"+query+":"+current} items={rows} start={mode==="library"?current*10:0} getLabel={item=>item.text} getMeta={item=>item.category} label={mode==="today"?"Today’s phrases":"Expressions"} isDone={item=>plan.progress.phrases.includes(item.id)} pagination={mode==="library"&&pages>1?<><button type="button" className="btn btn-ghost btn-sm" disabled={current===0} onClick={()=>setPage(current-1)} aria-label="Previous page"><ArrowLeft size={15}/></button><span>{current+1} / {pages}</span><button type="button" className="btn btn-ghost btn-sm" disabled={current+1>=pages} onClick={()=>setPage(current+1)} aria-label="Next page"><ArrowRight size={15}/></button></>:null} renderLesson={item=><ExpressionCard key={item.id} item={item} plan={plan} voice={voice} connected={connected} onPractice={onPractice}/>}/>}
 </>}
 </Panel>;
}
