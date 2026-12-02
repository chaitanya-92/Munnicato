import React,{useEffect,useState} from 'react';
import {NotebookPen,Download,Lock,ArrowRight} from 'lucide-react';
import {WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import {Panel} from '../components/ui/Panel.jsx';
import {AnimatedTabs} from '../components/motion/PremiumMotion.jsx';
import LessonBrowser from '../components/workspace/LessonBrowser.jsx';
import SelectControl from '../components/ui/SelectControl.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import ToggleField from '../components/ui/ToggleField.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import InlineError from '../components/ui/InlineError.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import {GROWTH_TECHNIQUES,GROWTH_CHALLENGES,GROWTH_PHASES,growthTechnique,growthChallenge} from '../config/growthJournal.js';
import GrowthEntryEditor,{entryTitle,GrowthComparison} from '../features/growth/GrowthEntryEditor.jsx';
import {useGrowthDaily} from '../features/growth/DailyGrowthJournal.jsx';
import {growthRequest,exportGrowth} from '../features/growth/growthApi.js';
import '../styles/growth-journal.css';

const tabs=[['overview','Overview'],['techniques','Techniques'],['journal','My Journal'],['challenges','Real-World Challenges'],['assessments','Assessments'],['history','Growth History']].map(([value,label])=>({value,label}));
const contextOptions=['all','personal','social','academic','professional'].map(value=>({value,label:value==='all'?'All contexts':value[0].toUpperCase()+value.slice(1)}));
const phaseOptions=[{value:-1,label:'All difficulty stages'},...GROWTH_PHASES.map((label,value)=>({value,label}))];
const byRecent=(a,b)=>b.updatedAt.localeCompare(a.updatedAt);
export default function GrowthJournalView({connected,navigate}){
 const daily=useGrowthDaily(connected);
 const [tab,setTab]=useState('overview'),[entries,setEntries]=useState([]),[cursor,setCursor]=useState(null),[loading,setLoading]=useState(connected),[error,setError]=useState(''),[revision,setRevision]=useState(0),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const [query,setQuery]=useState(''),[context,setContext]=useState('all'),[phase,setPhase]=useState(-1),[techGroup,setTechGroup]=useState('all'),[assessmentVersion,setAssessmentVersion]=useState(0);
 useEffect(()=>{let live=true;if(!connected){setEntries([]);setCursor(null);setLoading(false);return;}setLoading(true);setError('');growthRequest('/entries').then(data=>{if(live){setEntries(data.entries);setCursor(data.nextCursor);}}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[connected,revision]);
 function refresh(){setRevision(n=>n+1);daily.reload();}
 function changeTab(next){setTab(next);setQuery('');setMessage('');}
 function saved(entry){setEntries(old=>[entry,...old.filter(x=>x.id!==entry.id)].sort(byRecent));if(entry.kind==='daily')daily.setData(old=>old?{...old,current:entry.id==='daily-'+old.profile?.currentDay?entry:old.current,baseline:entry.id==='daily-'+((old.assignment?.cycle-1)*84+1)?entry:old.baseline}:old);}
 function deleted(id){setEntries(old=>old.filter(x=>x.id!==id));if(id.startsWith('daily-'))daily.setData(old=>old?{...old,current:old.current?.id===id?null:old.current,baseline:old.baseline?.id===id?null:old.baseline}:old);}
 async function more(){if(!cursor||busy)return;setBusy(true);setError('');try{const data=await growthRequest('/entries?cursor='+encodeURIComponent(cursor));setEntries(old=>[...new Map([...old,...data.entries].map(x=>[x.id,x])).values()].sort(byRecent));setCursor(data.nextCursor);}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function preference(value){setBusy(true);setError('');setMessage('');try{await growthRequest('/preferences','PUT',{personalization:value});daily.reload();setMessage('Privacy preference saved.');}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function download(){setBusy(true);setError('');try{await exportGrowth();setMessage('Journal export created.');}catch(e){setError(e.message);}finally{setBusy(false);}}
 const q=query.trim().toLowerCase(),matches=(...values)=>!q||values.join(' ').toLowerCase().includes(q);
 const techniques=GROWTH_TECHNIQUES.filter(x=>(techGroup==='all'||x.group===techGroup)&&matches(x.title,x.what,x.group));
 const challenges=GROWTH_CHALLENGES.filter(x=>(context==='all'||x.context===context)&&(phase<0||x.phase===phase)&&matches(x.title,x.action,x.context));
 const history=entries.filter(x=>matches(entryTitle(x),x.createdAt));
 const current=daily.data?.current,assignment=daily.data?.assignment,comparison=[...new Map([daily.data?.baseline,...entries].filter(Boolean).map(e=>[e.id,e])).values()],plan=entries.find(x=>x.kind==='technique'&&x.techniqueId==='black-notebook');
 const latestBy=(kind,id)=>entries.find(x=>x.kind===kind&&(kind==='technique'?x.techniqueId===id:x.challengeId===id));
 const empty=(description)=><EmptyState icon={NotebookPen} title="Nothing to show yet" description={description}/>;
 const common={connected,navigate,onSaved:saved,onDeleted:deleted};
 const paginate=cursor?<AsyncButton className="btn btn-outline btn-sm" pending={busy} onClick={more}>Load older entries</AsyncButton>:null;
 return <section className="growth-page">
  <WorkspacePageHeader title="The Growth Journal" description="Develop self-awareness, confidence and everyday communication through meaningful action and reflection." actions={<AsyncButton className="btn btn-outline btn-sm" icon={Download} pending={busy} disabled={!connected} onClick={download}>Export journal</AsyncButton>}/>
  <AnimatedTabs className="growth-tabs recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel="Growth Journal sections" items={tabs} value={tab} onChange={changeTab} rounded={false}/>
  <InlineError message={error||daily.error} onRetry={refresh}/>
  <div className="growth-main" key={tab}>
  {tab==='overview'&&<div className="growth-overview studio-fade">
   <Panel className="growth-panel"><h2>Today’s growth practice</h2>{daily.loading?<ProductLoader variant="inline" label="Loading today’s assignment"/>:assignment?<><p className="journey-meta">Cycle {assignment.cycle} · Day {assignment.day} · {GROWTH_PHASES[assignment.phase]}{assignment.minutes?' · '+assignment.minutes+' min reserved':''}</p><p><strong>{growthTechnique(assignment.techniqueId)?.title}</strong> · {growthChallenge(assignment.challengeId)?.title}</p>{assignment.checks.length>0&&<p>{assignment.checks.join(' · ')}</p>}<button className="btn btn-primary btn-sm" onClick={()=>changeTab('journal')}>{current?'Revisit today’s reflection':'Start today’s reflection'} <ArrowRight size={15}/></button></>:<><p>Set up your personalized learning journey to receive daily assignments. You can explore the techniques now.</p><button className="btn btn-outline btn-sm" onClick={()=>navigate('journey')}>Open My Learning Journey</button></>}</Panel>
   <Panel className="growth-panel"><h2>My three-phase improvement plan</h2>{plan?.responses?.goal?<><p>{plan.responses.goal}</p>{['phase1','phase2','phase3'].map((key,i)=>plan.responses[key]&&<p key={key}><strong>{GROWTH_PHASES[i]}:</strong> {plan.responses[key]}</p>)}</>:<p>Use the Black Notebook Method to set a personal baseline, define behaviours and create a roughly three-month (12-week) plan.</p>}<button className="btn btn-outline btn-sm" onClick={()=>{setTechGroup('all');changeTab('techniques');}}>Explore Black Notebook</button></Panel>
   <Panel className="growth-panel"><h2>My progress</h2>{loading?<ProductLoader variant="inline" label="Loading journal"/>:<GrowthComparison entries={comparison}/>}<button className="btn btn-outline btn-sm" onClick={()=>changeTab('assessments')}>Open assessments</button></Panel>
   <Panel className="growth-panel"><h2><Lock size={16}/> Privacy & personalization</h2><p>Your journal is stored in your account’s database, not shared with other learners or AI providers. It is not part of transcript analysis.</p><ToggleField icon={Lock} label="Personalize challenges using previous self-ratings" description="Off by default. With permission, Munnicato uses recent saved ratings to suggest relevant activities. This is rule-based and does not send your text or ratings to AI." checked={daily.data?.personalization===true} disabled={!connected||busy||daily.loading||!daily.data} onChange={preference}/>{message&&<p role="status" className="journey-meta">{message}</p>}</Panel>
  </div>}
  {tab==='techniques'&&<><div className="growth-toolbar"><SelectControl label="Technique group" value={techGroup} options={['all','Plan','Reflect','Practise','Apply','Measure'].map(value=>({value,label:value==='all'?'All techniques':value}))} onChange={setTechGroup}/><SearchField label="Search growth techniques" value={query} onChange={setQuery}/></div>{techniques.length?<LessonBrowser items={techniques} label="Growth techniques" getLabel={x=>x.title} getMeta={x=>x.frequency} isDone={x=>Boolean(latestBy('technique',x.id))} renderLesson={item=><GrowthEntryEditor key={item.id} kind="technique" techniqueId={item.id} previous={latestBy('technique',item.id)} {...common}/>}/>:empty('Try another technique or search.')}</>}
  {tab==='journal'&&<Panel className="growth-panel growth-scroll studio-fade">{daily.loading?<ProductLoader variant="inline" label="Loading private journal"/>:assignment?<GrowthEntryEditor key={'daily-'+assignment.cycle+'-'+assignment.day} kind="daily" assignment={assignment} entry={current} previous={entries.find(x=>x.kind==='daily'&&x.id!==current?.id&&x.techniqueId===assignment.techniqueId)} {...common}/>:empty('Set up your learning journey to receive a daily reflection. You can write responses in Techniques without a daily plan.')}</Panel>}
  {tab==='challenges'&&<><div className="growth-toolbar growth-challenge-filters"><SelectControl label="Challenge context" value={context} options={contextOptions} onChange={setContext}/><SelectControl label="Difficulty stage" value={phase} options={phaseOptions} onChange={setPhase}/><SearchField label="Search challenges" value={query} onChange={setQuery}/></div>{challenges.length?<LessonBrowser items={challenges} label="Real-world challenges" getLabel={x=>x.title} getMeta={x=>x.context+' · Stage '+(x.phase+1)} isDone={x=>latestBy('challenge',x.id)?.challengeStatus==='completed'} renderLesson={item=><GrowthEntryEditor key={item.id} kind="challenge" challengeId={item.id} previous={latestBy('challenge',item.id)} {...common}/>}/>:empty('Choose another context or stage.')}</>}
  {tab==='assessments'&&<div className="growth-overview studio-fade"><Panel className="growth-panel"><h2>Assessment history and comparison</h2>{loading?<ProductLoader variant="inline" label="Loading self-assessments"/>:<GrowthComparison entries={comparison}/>}<p className="journey-meta">Baseline · weekly scorecard · Black Notebook every 15 training days · monthly review on days 30 and 60 · cycle review on day 84. Overlapping reviews share one exercise.</p>{paginate}</Panel><Panel className="growth-panel"><h2>New personal scorecard</h2><GrowthEntryEditor key={assessmentVersion} kind="assessment" previous={entries.find(x=>x.kind==='assessment')} {...common}/><button className="btn btn-outline btn-sm" onClick={()=>setAssessmentVersion(n=>n+1)}>Start another assessment</button></Panel></div>}
  {tab==='history'&&<><div className="growth-toolbar"><SearchField label="Search growth history" placeholder="Search by title or date…" value={query} onChange={setQuery}/>{paginate}</div>{loading?<ProductLoader variant="inline" label="Loading journal history"/>:history.length?<LessonBrowser items={history} label="Saved entries" getLabel={entryTitle} getMeta={x=>x.updatedAt.slice(0,10)} renderLesson={item=><GrowthEntryEditor key={item.id} kind={item.kind} techniqueId={item.techniqueId} challengeId={item.challengeId} assignment={item.assignment} entry={item} {...common}/>}/>:empty('Saved reflections, challenges and assessments will appear here.')}</>}
  </div>
  <PageHint id="growth-journal" title="Your personal growth cycle" autoOpen={false} steps={['Start with the Black Notebook and a personal scorecard.','Choose a small real-world challenge and reflect on what happened.','Compare your own progress over time. Journal entries stay separate from AI feedback.']}/>
 </section>;
}
