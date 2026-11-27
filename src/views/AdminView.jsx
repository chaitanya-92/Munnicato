import React,{useEffect,useRef,useState} from 'react';
import { ArrowLeft,RefreshCw,ShieldCheck,Users,Activity,UserPlus,Video,Lock,Search,LogOut,Clock3 } from 'lucide-react';
import AdminFeedbackInbox from '../components/admin/AdminFeedbackInbox.jsx';
import AppModal from '../components/AppModal.jsx';
import {request} from '../lib/api.js';
import '../styles/admin.css';
const format=value=>value?new Date(value).toLocaleString():'Not recorded';
const number=value=>Number.isFinite(value)?value.toLocaleString():'Unavailable';
function Metric({icon:Icon,label,value,note}){return <article className="admin-metric"><div><Icon size={18}/>{label}</div><strong>{number(value)}</strong><small>{note}</small></article>;}
function AccessDialog({user,busy,error,onClose,onConfirm}){
 const [reason,setReason]=useState('');
 return <AppModal label={user.suspended?'Restore account':'Suspend account'} locked={busy} onClose={onClose} className="admin-confirm max-w-md"><h2>{user.suspended?'Restore':'Suspend'} account?</h2><p>{user.email}</p><p>{user.suspended?'The user can sign in again with Google.':'The user will lose access to Munnicato on subsequent authenticated requests. Their Google Drive files are not deleted.'}</p><label className="admin-field">Reason (required; do not include private information)<textarea className="textarea textarea-bordered w-full" maxLength={200} value={reason} onChange={e=>setReason(e.target.value)}/></label>{error&&<p role="alert" className="text-error">{error}</p>}<footer><button type="button" data-modal-initial-focus className="btn btn-outline" disabled={busy} onClick={onClose}>Cancel</button><button type="button" className={'btn '+(user.suspended?'btn-primary':'btn-error')} disabled={busy||reason.trim().length<8} onClick={()=>onConfirm(reason.trim())}>{busy?'Saving…':user.suspended?'Restore access':'Suspend access'}</button></footer></AppModal>;
}
export default function AdminView({onExit,onLogout}){
 const [data,setData]=useState(null),[users,setUsers]=useState([]),[audit,setAudit]=useState([]),[cursor,setCursor]=useState(null),[stack,setStack]=useState([]),[next,setNext]=useState(null),[email,setEmail]=useState(''),[applied,setApplied]=useState(''),[tab,setTab]=useState('users'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[reauth,setReauth]=useState(false),[forbidden,setForbidden]=useState(false),[target,setTarget]=useState(null),[saving,setSaving]=useState(false),[actionError,setActionError]=useState(''),[usage,setUsage]=useState(null);
 const sequence=useRef(0),actionLock=useRef(false),alive=useRef(true);
 const [service,setService]=useState(null),[checkingService,setCheckingService]=useState(false);
 const serviceLock=useRef(false);
 async function checkService(){if(serviceLock.current)return;serviceLock.current=true;setCheckingService(true);setService(null);try{const result=await request('/api/admin/check-coaching',{method:'POST',headers:{'Content-Type':'application/json','X-Munnicato-Admin':'1'},body:'{}'});if(alive.current)setService(result);}catch(cause){if(alive.current){setService({ok:false,error:cause.message});if(cause.code==='ADMIN_REAUTH'||[401,403].includes(cause.httpStatus))failure(cause);}}finally{serviceLock.current=false;if(alive.current)setCheckingService(false);}}
 const failure=cause=>{if(cause.code==='ADMIN_REAUTH')setReauth(true);else if(cause.httpStatus===401||cause.httpStatus===403)setForbidden(true);setError(cause.message||'Unable to load administration.');};
 async function load({position=cursor,search=applied}={}){
  const id=++sequence.current;setBusy(true);setError('');
  const filter=search?{email:search}:position?{cursor:position}:{};
  try{
   const [summary,list,history]=await Promise.all([request('/api/admin/overview'),request('/api/admin/users/search',{method:'POST',headers:{'Content-Type':'application/json','X-Munnicato-Admin':'1'},body:JSON.stringify(filter)}),request('/api/admin/audit')]);
   if(!alive.current||id!==sequence.current)return;
   setData(summary);setUsers(list.users);setNext(list.nextCursor);setAudit(history.entries);
  }catch(cause){if(alive.current&&id===sequence.current)failure(cause);}
  finally{if(alive.current&&id===sequence.current)setBusy(false);}
 }
 useEffect(()=>{alive.current=true;void load();return()=>{alive.current=false;sequence.current++;};},[]);
 async function changeAccess(reason){
  if(actionLock.current||!target)return;
  actionLock.current=true;setSaving(true);setActionError('');
  try{
   await request('/api/admin/users/'+encodeURIComponent(target.id)+'/access',{method:'PATCH',headers:{'Content-Type':'application/json','X-Munnicato-Admin':'1'},body:JSON.stringify({suspended:!target.suspended,reason})});
   if(!alive.current)return;
   setTarget(null);await load();
  }catch(cause){if(alive.current){setActionError(cause.message);if(cause.code==='ADMIN_REAUTH'||cause.httpStatus===401)failure(cause);}}
  finally{actionLock.current=false;if(alive.current)setSaving(false);}
 }
 async function openUsage(user){
  setUsage({user,loading:true});
  try{const result=await request('/api/admin/users/'+encodeURIComponent(user.id)+'/usage');if(alive.current)setUsage(old=>old?.user.id===user.id?{user,result}:old);}
  catch(cause){if(alive.current){setUsage(old=>old?.user.id===user.id?{user,error:cause.message}:old);if(cause.code==='ADMIN_REAUTH'||cause.httpStatus===401)failure(cause);}}
 }
 const submit=e=>{e.preventDefault();setApplied(email.trim());setCursor(null);setStack([]);void load({position:null,search:email.trim()});};
 return <main className="admin-page">
 <header className="admin-header"><div><span className="admin-kicker"><ShieldCheck size={16}/> MUNNICATO / OWNER CONSOLE</span><h1>Administration</h1><p>Account management and privacy-conscious product analytics.</p></div><div className="admin-actions"><button className="btn btn-outline btn-sm" onClick={onExit}><ArrowLeft size={15}/> Workspace</button><button className="btn btn-ghost btn-sm" onClick={onLogout}><LogOut size={15}/> Sign out</button></div></header>
 {reauth||forbidden?<section className="admin-panel"><h2>{reauth?'Verify your Google session':'Administrator access required'}</h2><p>{error}</p><a className="btn btn-primary" href="/auth/google?next=admin">Continue with Google</a></section>:<>
 {error&&<div role="alert" className="alert alert-warning">{error}<button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>load()}>Retry</button></div>}
 <div className="admin-toolbar"><p>{data?'Updated '+format(data.asOf):'Loading account analytics…'}</p><button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>load()}><RefreshCw size={15}/>{busy?'Loading…':'Refresh'}</button></div>
 {data&&<div className="admin-metrics">
 <Metric icon={Users} label="Observed accounts" value={data.total} note="Unique registered/returning Google accounts"/>
 <Metric icon={Activity} label="Recently active" value={data.active15m} note="Last 15 minutes · estimated presence"/>
 <Metric icon={Activity} label="Daily active" value={data.active24h} note="Rolling 24 hours"/>
 <Metric icon={Activity} label="Weekly active" value={data.active7d} note="Rolling 7 days"/>
 <Metric icon={Activity} label="Monthly active" value={data.active30d} note="Rolling 30 days"/>
 <Metric icon={UserPlus} label="Newly observed" value={data.new7d} note="First seen in the last 7 days"/>
 <Metric icon={Lock} label="Suspended" value={data.suspended} note="Application access disabled"/>
 <Metric icon={Video} label="Saved recordings" value={data.recordings} note="Metadata count only · originals stay in Drive"/>
 </div>}
 <section className="admin-panel"><div className="admin-panel-header"><div><h2>AI service health</h2><p>Test coaching with a synthetic sample. No user's recording or transcript is sent.</p></div><button type="button" className="btn btn-outline btn-sm" disabled={checkingService} onClick={checkService}>{checkingService?'Testing…':'Test coaching'}</button></div>{service&&<p role="status" className={service.ok?'text-success':'text-error'}>{service.ok?'Coaching verified · '+service.model:service.error||'Coaching is unavailable.'}</p>}</section>
 <AdminFeedbackInbox onAccessError={failure}/>
 <section className="admin-panel"><div className="admin-panel-header"><div><h2>Manage platform</h2><p>Directory data starts from deployment; old accounts appear on their next visit.</p></div><div className="admin-actions" role="group" aria-label="Admin views"><button className={'btn btn-sm '+(tab==='users'?'btn-primary':'btn-outline')} aria-pressed={tab==='users'} onClick={()=>setTab('users')}>Users</button><button className={'btn btn-sm '+(tab==='audit'?'btn-primary':'btn-outline')} aria-pressed={tab==='audit'} onClick={()=>setTab('audit')}>Audit log</button></div></div>
 {tab==='users'?<>
 <form className="admin-search" onSubmit={submit}><input className="input input-bordered" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Search exact Google email" aria-label="Search user email"/><button className="btn btn-outline" disabled={busy}><Search size={16}/> Search</button><button type="button" className="btn btn-ghost" disabled={busy} onClick={()=>{setEmail('');setApplied('');setStack([]);setCursor(null);void load({position:null,search:''});}}>Clear</button></form>
 <div className="admin-table-wrap"><table className="table admin-table"><thead><tr><th>Account</th><th>First observed</th><th>Last login</th><th>Last activity</th><th>Access</th><th>Actions</th></tr></thead><tbody>{users.map(user=><tr key={user.id}><td><strong>{user.name}</strong><small>{user.email}</small></td><td>{format(user.firstSeenAt)}</td><td>{format(user.lastLoginAt)}</td><td>{format(user.lastSeenAt)}</td><td><span className={user.suspended?'text-error':'text-success'}>{user.suspended?'Suspended':'Allowed'}</span></td><td><div className="admin-actions"><button className="btn btn-outline btn-xs" onClick={()=>openUsage(user)}>Usage</button>{user.manageable&&<button className={'btn btn-xs '+(user.suspended?'btn-outline':'btn-error btn-outline')} onClick={()=>{setActionError('');setTarget(user);}}>{user.suspended?'Restore':'Suspend'}</button>}</div></td></tr>)}</tbody></table></div>
 {!busy&&!users.length&&<p>No matching accounts.</p>}
 <footer className="admin-pagination"><button className="btn btn-outline btn-sm" disabled={busy||!stack.length} onClick={()=>{const prior=stack.at(-1);setStack(s=>s.slice(0,-1));setCursor(prior);void load({position:prior});}}>Previous</button><span>Page {stack.length+1}</span><button className="btn btn-outline btn-sm" disabled={busy||!next} onClick={()=>{setStack(s=>[...s,cursor]);setCursor(next);void load({position:next});}}>Next</button></footer>
 </>:<div className="admin-table-wrap"><table className="table admin-table"><thead><tr><th>Time</th><th>Action</th><th>Administrator ID</th><th>Target ID</th><th>Reason</th></tr></thead><tbody>{audit.map(entry=><tr key={entry.id}><td>{format(entry.at)}</td><td>{entry.event.replaceAll('_',' ')}</td><td>{entry.actorId}</td><td>{entry.targetId||'—'}</td><td>{entry.reason||'—'}</td></tr>)}</tbody></table>{!audit.length&&<p>No audit entries.</p>}</div>}
 </section><section className="admin-privacy"><ShieldCheck size={20}/><div><strong>Privacy boundary</strong><p>Admin access exposes account identities, activity timestamps, counts and explicitly submitted product feedback. No playback, recording files, transcripts, notes, credentials, IP history or impersonation tools are provided.</p></div></section>
 {target&&<AccessDialog user={target} busy={saving} error={actionError} onClose={()=>setTarget(null)} onConfirm={changeAccess}/>}
 {usage&&<AppModal label="Account usage" onClose={()=>setUsage(null)} className="admin-confirm max-w-md"><h2>Account usage</h2><p>{usage.user.email}</p>{usage.loading?<p role="status">Loading counts…</p>:usage.error?<p role="alert">{usage.error}</p>:<dl>{[['Saved recordings',usage.result.recordings],['Daily practice records',usage.result.learningDays],['Question progress records',usage.result.academyItems]].map(([label,value])=><div className="admin-usage-row" key={label}><dt>{label}</dt><dd>{number(value)}</dd></div>)}</dl>}<button className="btn btn-outline" onClick={()=>setUsage(null)}>Close</button></AppModal>}
 </>}
 </main>;
}
