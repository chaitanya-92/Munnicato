import React,{useEffect,useRef,useState} from 'react';
import {MessageSquare,RefreshCw} from 'lucide-react';
import SelectControl from '../ui/SelectControl.jsx';
import FormField from '../ui/FormField.jsx';
import AsyncButton from '../ui/AsyncButton.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import InlineError from '../ui/InlineError.jsx';
import ProductLoader from '../ui/ProductLoader.jsx';
import {Panel} from '../ui/Panel.jsx';
import FeedbackEntry from '../feedback/FeedbackEntry.jsx';
import {request} from '../../lib/api.js';
import {FEEDBACK_STATUSES} from '../../config/feedback.js';
import '../../styles/feedback.css';
export default function AdminFeedbackInbox({onAccessError}){
 const [open,setOpen]=useState(false),[entries,setEntries]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[cursor,setCursor]=useState(null),[next,setNext]=useState(null),[stack,setStack]=useState([]),[saving,setSaving]=useState(null);
 const seq=useRef(0),lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;seq.current++;};},[]);
 function failure(cause){setError(cause.message);if([401,403].includes(cause.httpStatus)){setEntries([]);onAccessError?.(cause);}}
 async function load(position=null){const id=++seq.current;setBusy(true);setError('');try{const result=await request('/api/admin/feedback'+(position?'?cursor='+encodeURIComponent(position):''));if(alive.current&&id===seq.current){setEntries(result.entries);setNext(result.nextCursor);setCursor(position);}}catch(cause){if(alive.current&&id===seq.current)failure(cause);}finally{if(alive.current&&id===seq.current)setBusy(false);}}
 async function change(id,status){if(lock.current)return;lock.current=true;setSaving(id);setError('');try{const result=await request('/api/admin/feedback/'+encodeURIComponent(id),{method:'PATCH',headers:{'Content-Type':'application/json','X-Munnicato-Admin':'1'},body:JSON.stringify({status})});if(alive.current)setEntries(old=>old.map(x=>x.id===id?result.entry:x));}catch(cause){if(alive.current)failure(cause);}finally{lock.current=false;if(alive.current)setSaving(null);}}
 return <Panel as="section" className="admin-panel feedback-inbox"><div className="admin-panel-header"><SectionHeading title={<><MessageSquare size={18}/> Product feedback</>} description="Review user-submitted issues, ideas and ratings."/><button type="button" className="btn btn-outline btn-sm" disabled={busy||!!saving} onClick={()=>{if(open){setOpen(false);setEntries([]);setStack([]);setCursor(null);}else{setOpen(true);void load();}}}>{open?'Close inbox':'Open feedback inbox'}</button></div>{open&&<><div className="feedback-panel-heading"><small>Newest first · 25 per page</small><AsyncButton className="btn btn-outline btn-sm" pending={busy} pendingLabel="Refreshing…" disabled={!!saving} icon={RefreshCw} onClick={()=>load(cursor)}>Refresh</AsyncButton></div><InlineError message={error}/>{busy?<ProductLoader variant="inline" label="Loading feedback"/>:entries.length?entries.map(entry=><FeedbackEntry key={entry.id} entry={entry} showAccount><FormField label="Review status" className="feedback-status-field"><SelectControl label={'Review status for '+entry.title} size="small" value={entry.status} disabled={!!saving||busy} options={Object.entries(FEEDBACK_STATUSES).map(([value,label])=>({value,label}))} onChange={status=>change(entry.id,status)}/></FormField>{saving===entry.id&&<p role="status" className="text-xs">Saving status…</p>}</FeedbackEntry>):!error&&<EmptyState icon={MessageSquare} title="No feedback submitted yet"/>}<footer className="admin-pagination"><button className="btn btn-outline btn-sm" disabled={busy||!!saving||!stack.length} onClick={()=>{const prior=stack.at(-1);setStack(old=>old.slice(0,-1));void load(prior);}}>Previous</button><span>Page {stack.length+1}</span><button className="btn btn-outline btn-sm" disabled={busy||!!saving||!next} onClick={()=>{setStack(old=>[...old,cursor]);void load(next);}}>Next</button></footer></>}</Panel>;
}
