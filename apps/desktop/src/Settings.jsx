import MediaPermissions from './MediaPermissions.jsx';
import SelectControl from '../../../src/components/ui/SelectControl.jsx';
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ShieldCheck,Database,HardDrive,Download,Clock,Bell,Archive,CheckCircle2,RefreshCw,FolderOpen,AlertCircle,ChevronDown,LockKeyhole} from 'lucide-react';
import {defaults,normalizePreferences,preferencesKey} from './maintenance.ts';
import {readState,writeState,notifyPractice,createBackup,isNative,stateEntries,listRecordings,listBackups,restoreBackup,exportBackup,importBackup,checkStorage} from './storage.js';
import ReminderDateTimePicker from './ReminderDateTimePicker.tsx';
import './settings.css';

function Section({icon:Icon,title,description,children,action}){
 return <section className="preferences-card" aria-label={title}>
  <header className="preferences-card-header"><span className="preferences-icon"><Icon size={18} strokeWidth={1.8}/></span><div><h2>{title}</h2><p>{description}</p></div>{action&&<div className="preferences-header-action">{action}</div>}</header>
  <div className="preferences-card-body">{children}</div>
 </section>;
}
function Switch({label,description,checked,disabled,onChange}){
 return <label className="preferences-row preferences-switch-row"><span className="preferences-row-copy"><strong>{label}</strong><small>{description}</small></span><span className="preferences-switch"><input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={e=>onChange(e.target.checked)}/><span className="preferences-switch-track" aria-hidden="true"/></span></label>;
}
function formatBytes(bytes){return bytes>=1073741824?(bytes/1073741824).toFixed(2)+' GB':(bytes/1048576).toFixed(1)+' MB';}
function formatBackup(name){const date=new Date(Number(name.slice(7)));return Number.isNaN(date.getTime())?name:date.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}
function Stat({icon:Icon,label,value,detail}){return <div className="preferences-stat"><Icon size={18} strokeWidth={1.8}/><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>;}
export default function Settings(){
 const [info,setInfo]=useState(null),[operation,setOperation]=useState(''),[error,setError]=useState(''),[path,setPath]=useState(''),[backups,setBackups]=useState([]),[chosen,setChosen]=useState(''),[notice,setNotice]=useState(''),[prefs,setPrefs]=useState(defaults),[ready,setReady]=useState(false),[saving,setSaving]=useState(false),[saved,setSaved]=useState(false),[details,setDetails]=useState(false);
 const native=isNative(),busy=Boolean(operation),pending=useRef(false),mounted=useRef(true),current=useRef(defaults);
 const refresh=useCallback(async()=>{const [s,r,b]=await Promise.all([stateEntries(),listRecordings(),listBackups()]);if(mounted.current){setInfo({entries:s.length,recordings:r.length,bytes:r.reduce((n,x)=>n+(x.size||x.blob?.size||0),0)});setBackups(b);}},[]);
 useEffect(()=>{mounted.current=true;readState(preferencesKey).then(value=>{if(!mounted.current)return;const next=normalizePreferences(value);current.current=next;setPrefs(next);setReady(true);}).catch(e=>{if(mounted.current)setError(String(e));});refresh().catch(e=>{if(mounted.current)setError(String(e));});return()=>{mounted.current=false;};},[refresh]);
 async function update(patch){
  if(!ready||pending.current)return;
  pending.current=true;const previous=current.current,next=normalizePreferences({...previous,...patch});current.current=next;setPrefs(next);setSaving(true);setSaved(false);setError('');
  try{await writeState(preferencesKey,next);if(mounted.current)setSaved(true);window.dispatchEvent(new Event('munnicato-maintenance-changed'));}
  catch(e){current.current=previous;if(mounted.current){setPrefs(previous);setError('Could not save preferences: '+String(e));}}
  finally{pending.current=false;if(mounted.current)setSaving(false);}
 }
 async function enableReminder(){if(pending.current||!ready)return;setError('');setOperation('notifications');try{if(await notifyPractice('test',true))await update({reminders:true});else setError('Allow notifications in macOS System Settings.');}catch(e){setError(String(e));}finally{if(mounted.current)setOperation('');}}
 async function backup(){if(busy||!native)return;setOperation('backup');setError('');setNotice('');try{const target=await createBackup();if(mounted.current){setPath(target);setNotice('Backup created successfully.');}await refresh();}catch(e){if(mounted.current)setError(String(e));}finally{if(mounted.current)setOperation('');}}
 async function restore(){if(!chosen||busy||!confirm('Restore missing items from this backup? Existing entries will not be overwritten.'))return;setOperation('restore');setError('');setNotice('');try{const result=await restoreBackup(chosen);if(mounted.current)setNotice(result);await refresh();}catch(e){if(mounted.current)setError(String(e));}finally{if(mounted.current)setOperation('');}}
 async function nativeAction(kind){if(busy||!native)return;if(kind==='import'&&!confirm('Import missing items from an external backup? Existing entries will be preserved.'))return;setOperation(kind);setError('');setNotice('');try{const result=kind==='export'?await exportBackup(chosen):kind==='import'?await importBackup():await checkStorage();if(result&&mounted.current){setNotice(kind==='export'?'Backup copied to: '+result:result);await refresh();}}catch(e){if(mounted.current)setError(String(e));}finally{if(mounted.current)setOperation('');}}
 return <section className="preferences-page">
  <div className="preferences-heading"><div><span className="offline-eyebrow">WORKSPACE PREFERENCES</span><h1>Settings & data</h1><p>Manage storage, backups, device access and your practice reminders.</p></div><span className="preferences-save-status" role="status">{saving?<><RefreshCw size={14} className="preferences-spin"/> Saving…</>:saved?<><CheckCircle2 size={15}/> Preferences saved</>:<><LockKeyhole size={14}/> Local only</>}</span></div>
  <div className="preferences-stats" aria-label="Storage overview">
   <Stat icon={Database} label="Storage engine" value={native?'SQLite':'IndexedDB'} detail={info?info.entries+' saved entries':'Loading…'}/>
   <Stat icon={HardDrive} label="Local recordings" value={info?formatBytes(info.bytes):'—'} detail={info?info.recordings+' '+(info.recordings===1?'session':'sessions'):'Loading…'}/>
   <Stat icon={Archive} label="Backup snapshots" value={String(backups.length)} detail={backups.length?'Latest: '+formatBackup(backups[0]):'No backups yet'}/>
  </div>
  {error&&<div className="preferences-message is-error" role="alert"><AlertCircle size={17}/><span>{error}</span><button className="btn btn-ghost btn-sm" onClick={()=>setError('')}>Dismiss</button></div>}
  {notice&&<div className="preferences-message" role="status"><CheckCircle2 size={17}/><span>{notice}</span><button className="btn btn-ghost btn-sm" onClick={()=>setNotice('')}>Dismiss</button></div>}
  <div className="preferences-grid">
   <Section icon={Archive} title="Backup & restore" description="Protect your learning history and recordings.">
    <Switch label="Daily automatic local backup" description="Once a day while open. Pauses after seven snapshots." checked={prefs.backup} disabled={!ready||saving||busy} onChange={backup=>update({backup})}/>
    <div className="preferences-row"><div className="preferences-row-copy"><strong>Manual backup</strong><small>Save a complete local snapshot.</small></div><button className="btn btn-primary btn-sm preferences-button" disabled={busy||!native} onClick={backup}><Download size={15}/>{operation==='backup'?'Creating…':'Create backup'}</button></div>
    <div className="preferences-restore"><span className="muni-field-label">Restore missing data</span><div className="preferences-restore-controls"><SelectControl label="Restore missing data" size="small" value={chosen} disabled={!backups.length||busy} placeholder={backups.length?'Select a snapshot':'No snapshots available'} onChange={setChosen} options={backups.map(x=>({value:x,label:formatBackup(x)}))}/><button className="btn btn-outline btn-sm preferences-button" disabled={!chosen||busy||!native} onClick={restore}>{operation==='restore'?'Restoring…':'Restore'}</button></div><small>Existing data will not be overwritten.</small><div className="offline-actions"><button className="btn btn-outline btn-sm" disabled={!native||busy||!chosen} onClick={()=>nativeAction('export')}>Export selected backup</button><button className="btn btn-outline btn-sm" disabled={!native||busy} onClick={()=>nativeAction('import')}>Import external backup</button><button className="btn btn-ghost btn-sm" disabled={!native||busy} onClick={()=>nativeAction('check')}>Check storage integrity</button></div></div>
    {path&&<div className="preferences-path"><button className="preferences-disclosure" aria-expanded={details} onClick={()=>setDetails(x=>!x)}><FolderOpen size={15}/> Backup location <ChevronDown size={15}/></button>{details&&<code>{path}</code>}</div>}
   </Section>
   <Section icon={Bell} title="Practice reminders" description="Stay consistent without distractions.">
    <Switch label="Native daily practice and delayed-review reminders" description="Daily practice and recordings ready for review." checked={prefs.reminders} disabled={!ready||saving||busy||!native} onChange={enabled=>enabled?enableReminder():update({reminders:false})}/>
    <ReminderDateTimePicker value={prefs} disabled={!ready||saving||busy} onSave={update}/>
    <div className="preferences-note"><Clock size={16}/><span>Daily practice reminders start on the selected date and run while the app is open. macOS manages notification permissions.</span></div>
    <div className="preferences-row"><div className="preferences-row-copy"><strong>Delayed self-review</strong><small>Remind me when a recording is 24 hours old.</small></div><span className="preferences-state">{prefs.reminders?'Enabled':'Off'}</span></div>
   </Section>
   <Section icon={ShieldCheck} title="Camera & microphone" description="Manage local recording permissions."><MediaPermissions diagnostics/></Section>
  </div>
  <section className="preferences-privacy"><span className="preferences-icon"><ShieldCheck size={20} strokeWidth={1.8}/></span><div><h2>Private by design</h2><p>All practice data stays on this device. No accounts, AI or cloud uploads. Legacy data is retained after migration.</p><small>Keep an external copy of important backups to protect against drive failure.</small></div><span className="preferences-local"><LockKeyhole size={13}/> Offline</span></section>
 </section>;
}
