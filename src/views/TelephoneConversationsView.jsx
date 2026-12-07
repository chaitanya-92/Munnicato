import FavouriteButton,{FavouriteHeading} from '../components/ui/FavouriteButton.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {Phone} from 'lucide-react';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import LessonBrowser from '../components/workspace/LessonBrowser.jsx';
import SelectControl from '../components/ui/SelectControl.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import InlineError from '../components/ui/InlineError.jsx';
import {TELEPHONE_CATEGORIES,TELEPHONE_LEVELS,TELEPHONE_LESSONS} from '../config/telephoneConversations.js';
import {bandFor} from '../config/learningJourney.js';
import {journeyRequest} from '../features/journey/JourneyControls.jsx';
import {TelephoneLesson} from '../features/telephone/TelephoneLesson.jsx';
import '../styles/telephone-conversations.css';

export default function TelephoneConversationsView({connected,navigate,onPracticeMedia}){
 const [level,setLevel]=useState(1),[category,setCategory]=useState('all'),[query,setQuery]=useState(''),[progress,setProgress]=useState({}),[error,setError]=useState(''),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let live=true;if(!connected)return;setLoading(true);setError('');journeyRequest('/academy/telephone','GET').then(data=>{if(!live)return;setProgress(data.progress||{});if(data.profile?.level){const band=bandFor(data.profile.level);if(band>=0)setLevel(band);}}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[connected,revision]);
 const items=useMemo(()=>TELEPHONE_LESSONS.filter(x=>x.band===level&&(category==='all'||x.category===category)&&(!query.trim()||[x.title,x.context,x.say,x.category,...x.replies].join(' ').toLowerCase().includes(query.trim().toLowerCase()))),[level,category,query]);
 async function mark(item,reflection){if(!connected||loading||saving||progress[item.id]?.done)return;setSaving(true);setError('');try{const data=await journeyRequest('/academy/telephone','POST',{id:item.id,reflection});setProgress(old=>({...old,[item.id]:data.result}));}catch(e){setError(e.message);}finally{setSaving(false);}}
 return <section className="telephone-page">
  <WorkspacePageHeader title="Telephonic Conversations" description="Learn how to start, maintain and end natural telephone calls in everyday life and at work." actions={<><WorkspaceCount label="practised" value={loading?'…':Object.values(progress).filter(x=>x.done).length}/><button className="btn btn-outline btn-sm" onClick={()=>navigate('daily-plan')}>Daily practice</button></>}/>
  <div className="telephone-toolbar"><SelectControl label="Difficulty" size="small" value={level} options={TELEPHONE_LEVELS.map((label,value)=>({label,value}))} onChange={setLevel}/><SelectControl label="Telephone category" size="small" value={category} options={[{label:'All categories',value:'all'},...TELEPHONE_CATEGORIES.map(value=>({label:value,value}))]} onChange={setCategory}/><SearchField label="Search telephone lessons" value={query} onChange={setQuery} placeholder="Search situations…"/></div>
  <InlineError message={error} onRetry={()=>setRevision(n=>n+1)}/>
  {!connected&&<p className="journey-meta">Browse freely. Connect your account to save practice.</p>}
  {items.length?<LessonBrowser items={items} label="Telephone situations" getLabel={x=>x.title} getMeta={x=>x.category} isDone={x=>progress[x.id]?.done} renderLesson={item=><><div className="muni-favourite-heading"><FavouriteButton kind="telephone" item={item}/></div><TelephoneLesson key={item.id} item={item} reviewed={!!progress[item.id]?.done} onRecord={exercise=>onPracticeMedia(exercise,'audio')} saving={saving} disabled={loading} onReview={connected?reflection=>mark(item,reflection):undefined}/></>}/>:<EmptyState icon={Phone} title="No matching situations" description="Try another category or search."/>}
 </section>;
}
