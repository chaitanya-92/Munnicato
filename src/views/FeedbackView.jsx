import React,{useEffect,useRef,useState} from 'react';
import {MessageSquare,Send,Star,CheckCircle2,RefreshCw,ShieldCheck} from 'lucide-react';
import SelectControl from '../components/ui/SelectControl.jsx';
import FormField from '../components/ui/FormField.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import InlineError from '../components/ui/InlineError.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import {Panel} from '../components/ui/Panel.jsx';
import FeedbackEntry from '../components/feedback/FeedbackEntry.jsx';
import {request} from '../lib/api.js';
import {FEEDBACK_CATEGORIES,FEEDBACK_AREAS,validateFeedback} from '../config/feedback.js';
import '../styles/feedback.css';
const initial=()=>({category:'suggestion',area:'general',title:'',message:'',rating:null,requestId:crypto.randomUUID()});
export default function FeedbackView({connected}){
 const [draft,setDraft]=useState(initial),[entries,setEntries]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[historyError,setHistoryError]=useState(''),[success,setSuccess]=useState('');
 const lock=useRef(false),sequence=useRef(0),alive=useRef(true);
 async function load(){const id=++sequence.current;setLoading(true);setHistoryError('');try{const result=await request('/api/feedback');if(alive.current&&id===sequence.current)setEntries(result.entries||[]);}catch(cause){if(alive.current&&id===sequence.current)setHistoryError(cause.message);}finally{if(alive.current&&id===sequence.current)setLoading(false);}}
 useEffect(()=>{alive.current=true;if(connected)void load();else setLoading(false);return()=>{alive.current=false;sequence.current++;};},[connected]);
 const update=(key,value)=>{setDraft(old=>({...old,[key]:value,requestId:crypto.randomUUID()}));setSuccess('');};
 async function submit(event){event.preventDefault();if(lock.current||!connected||!validateFeedback(draft))return;lock.current=true;setBusy(true);setError('');setSuccess('');try{const result=await request('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json','X-Munnicato-Feedback':'1'},body:JSON.stringify(draft)});if(!alive.current)return;setDraft(initial());setSuccess('Thank you! Your feedback has been received.');sequence.current++;setLoading(false);setEntries(old=>[result.entry,...old.filter(x=>x.id!==result.entry.id)].slice(0,20));}catch(cause){if(alive.current)setError(cause.message);}finally{lock.current=false;if(alive.current)setBusy(false);}}
 return <section className="feedback-page"><SectionHeading as="header" className="feedback-heading" level="h1" eyebrow={<><MessageSquare size={16}/> HELP IMPROVE MUNNICATO</>} eyebrowClassName="feedback-kicker" title="Feedback" description="Tell us what works, what doesn’t, and what you’d like to see next."/>
 <div className="feedback-layout"><Panel as="form" className="feedback-panel" onSubmit={submit}><SectionHeading title="Share your feedback" description="Report a problem or suggest an improvement."/>
 <fieldset disabled={busy||!connected}><div className="feedback-fields"><FormField label="Feedback type"><SelectControl label="Feedback type" value={draft.category} options={Object.entries(FEEDBACK_CATEGORIES).map(([value,label])=>({value,label}))} disabled={busy||!connected} onChange={value=>update("category",value)}/></FormField><FormField label="Product area"><SelectControl label="Product area" value={draft.area} options={Object.entries(FEEDBACK_AREAS).map(([value,label])=>({value,label}))} disabled={busy||!connected} onChange={value=>update("area",value)}/></FormField></div>
 <FormField label="Title"><input aria-label="Title" className="input input-bordered w-full" required minLength={3} maxLength={100} value={draft.title} onChange={e=>update('title',e.target.value)} placeholder="A short summary"/></FormField>
 <FormField label="Your feedback"><textarea aria-label="Your feedback" className="textarea textarea-bordered w-full" required minLength={10} maxLength={2000} rows={5} value={draft.message} onChange={e=>update('message',e.target.value)} placeholder="Describe your experience, expected behavior or idea."/><small className="feedback-character-count">{draft.message.length}/2000 characters</small></FormField>
 <FormField label="Overall experience (optional)"><div className="feedback-stars" role="group" aria-label="Overall experience">{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={n+' out of 5 stars'} aria-pressed={draft.rating===n} className={'btn btn-ghost btn-square '+(n<=(draft.rating||0)?'is-rated':'')} onClick={()=>update('rating',draft.rating===n?null:n)}><Star size={21} fill={n<=(draft.rating||0)?'currentColor':'none'}/></button>)}</div></FormField>
 <div className="feedback-privacy"><ShieldCheck size={18}/><p>Your feedback and account email are visible to authorized administrators only. Please don't include credentials, recordings or sensitive information.</p></div>
 <AsyncButton className="btn btn-primary" disabled={!connected||!validateFeedback(draft)} pending={busy} pendingLabel="Submitting…" icon={Send} type="submit">Submit feedback</AsyncButton></fieldset>
 <InlineError message={error}/>{success&&<p role="status" className="feedback-success"><CheckCircle2 size={18}/>{success}</p>}
 </Panel><Panel as="section" className="feedback-panel"><div className="feedback-panel-heading"><SectionHeading title="Your submissions" description="Latest 20 reports and their review status."/><AsyncButton className="btn btn-ghost btn-sm btn-square" aria-label="Refresh submissions" pending={loading} pendingLabel="" disabled={busy||!connected} icon={RefreshCw} onClick={load}/></div>{loading?<ProductLoader variant="inline" label="Loading feedback"/>:historyError?<InlineError message={historyError} onRetry={load}/>:!entries.length?<EmptyState icon={MessageSquare} title="No feedback submitted yet" description="Your submitted reports will appear here."/>:entries.map(entry=><FeedbackEntry key={entry.id} entry={entry}/>)}</Panel></div></section>;
}
