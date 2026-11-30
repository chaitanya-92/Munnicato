import React,{useEffect,useState} from 'react';
import {ArrowRight,Video,Mic,BookOpen,Lightbulb,Clock,Library,CalendarCheck} from 'lucide-react';
import {Panel} from '../components/ui/Panel.jsx';
import {WorkspacePage,WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import useDailyPractice from '../hooks/useDailyPractice.js';
import {videoProgress} from '../config/dailyPractice.js';
import {grammarSummary} from '../config/grammar.js';
import {request} from '../lib/api.js';
import '../styles/overview.css';

const shortcuts=[['studio','Record video',Video],['voice','Record audio',Mic],['topics','Find a speaking topic',Lightbulb],['vocabulary','Learn vocabulary',BookOpen]];
function useJourneySummary(connected){
 const [state,setState]=useState({loading:Boolean(connected),data:null,error:''});
 const [revision,retry]=useState(0);
 useEffect(()=>{let live=true;if(!connected){setState({loading:false,data:null,error:''});return;}
 setState({loading:true,data:null,error:''});
 request('/api/journey',{headers:{'X-Munnicato-Journey':'1'}}).then(data=>{if(live)setState({loading:false,data,error:''});}).catch(error=>{if(live)setState({loading:false,data:null,error:error.message||'Unable to load learning journey.'});});
 return()=>{live=false;};},[connected,revision]);
 return {...state,retry:()=>retry(v=>v+1)};
}
export default function OverviewView({connected,records=[],loadingRecords,libraryError,refreshRecords,navigate}){
 const plan=useDailyPractice(connected),journey=useJourneySummary(connected);
 const {date,goals,progress}=plan;
 const video=videoProgress(records,date),grammar=grammarSummary(date,goals.grammar,progress.grammarAnswers);
 const tasks=[['Warm up','pronunciation-gym',progress.mouthMinutes,goals.mouthMinutes],['Learn vocabulary','vocabulary',progress.words.length,goals.words],['Practice grammar','grammar',grammar.completed,goals.grammar],['Practice phrases','conversation-toolkit',progress.phrases.length,goals.phrases],['Ask better questions','questions',progress.questions.length,goals.questions],['Record a video','studio',video.complete,goals.videos]];
 const ready=connected&&!plan.loading&&!plan.error&&!loadingRecords&&!libraryError;
 const completed=tasks.filter(t=>t[2]>=t[3]).length,next=tasks.find(t=>t[2]<t[3]);
 const day=journey.data?.day;
 const firstTask=day&&['record','review','articulation','language','listening','skill','retry'].find(key=>!day.progress?.[key]?.done);
 const journeyLabels={record:'Record a baseline',review:'Review your recording',articulation:'Practice articulation',language:'Build language skills',listening:'Practice listening',skill:'Train a communication skill',retry:'Record a corrective take'};
 const minutes=Math.floor(records.reduce((sum,r)=>sum+Math.max(0,Number(r.duration)||0),0)/60);
 return <WorkspacePage family="dashboard" className="muni-overview">
 <WorkspacePageHeader title="Overview" description="See your next step, continue training and review your practice."/>
 <Panel as="section" className="overview-next">
 <div><p className="muni-page-kicker">YOUR NEXT STEP</p><h2>{journey.loading?'Loading your learning plan…':journey.error?'Your learning plan is unavailable':!connected?'Connect your account to get started':!journey.data?.profile?'Personalize your learning journey':firstTask?journeyLabels[firstTask]:'Review your training day'}</h2>
 <p>{day?'Day '+day.number+' · '+day.theme:journey.error?'Retry to load your current training assignment.':'Choose your level and goals to get a personalized training plan.'}</p></div>
 <button className="btn btn-primary" disabled={journey.loading||!connected} onClick={()=>journey.error?journey.retry():navigate('journey')}>{journey.error?'Retry':journey.data?.profile?'Continue journey':'Set up my plan'}<ArrowRight size={16}/></button>
 </Panel>
 <Panel as="section" className="overview-panel">
 <div className="overview-heading"><div><h2>Daily practice</h2><p>Independent daily targets · {date}</p></div><button className="btn btn-outline" onClick={()=>navigate('daily-plan')}>Open daily practice <ArrowRight size={15}/></button></div>
 {plan.error?<p role="alert">{plan.error} <button className="btn btn-outline btn-sm" onClick={plan.retry}>Retry</button></p>:!connected?<p>Connect your account to view daily progress.</p>:plan.loading||loadingRecords?<p role="status">Loading daily progress…</p>:libraryError?<p role="alert">Recording progress is unavailable. <button className="btn btn-outline btn-sm" onClick={refreshRecords}>Retry</button></p>:<>
 <div className="overview-progress"><strong>{completed} of 6 daily goals completed</strong><progress className="progress progress-primary" max={6} value={completed} aria-label="Daily goals completed"/></div>
 <div className="overview-goals">{tasks.map(([label,route,count,target])=><div key={route}><span>{label}</span><strong>{count} / {target}</strong></div>)}</div>
 {ready&&next&&<button className="btn btn-primary btn-sm" onClick={()=>navigate(next[1])}>Next: {next[0]}<ArrowRight size={14}/></button>}
 {ready&&!next&&<p>All daily targets are complete.</p>}
 </>}
 </Panel>
 <div className="overview-stats">{[[Library,'Saved sessions',records.length],[Clock,'Recorded minutes',minutes],[CalendarCheck,'Videos today',video.total]].map(([Icon,label,value])=><Panel key={label} className="overview-stat"><Icon size={20}/><span>{label}</span><strong>{!connected||loadingRecords||libraryError?'—':value}</strong></Panel>)}</div>
 <section className="overview-panel"><h2>Quick access</h2><div className="overview-shortcuts">{shortcuts.map(([route,label,Icon])=><button className="btn btn-outline" key={route} onClick={()=>navigate(route)}><Icon size={17}/>{label}<ArrowRight size={15}/></button>)}</div></section>
 </WorkspacePage>;
}
