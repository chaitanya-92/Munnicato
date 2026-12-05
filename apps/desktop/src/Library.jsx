import React,{useEffect,useState} from 'react';
import {Search,RefreshCw} from 'lucide-react';
import {listRecordings,deleteRecording} from './storage.js';
function Entry({record,refresh}){
 const [url,setUrl]=useState(''),[mode,setMode]=useState('closed'),[error,setError]=useState('');
 useEffect(()=>{if(mode==='closed')return;const next=URL.createObjectURL(record.blob);setUrl(next);return()=>URL.revokeObjectURL(next);},[record.blob,mode]);
 const ext=record.mime?.includes('mp4')?(record.kind==='audio'?'m4a':'mp4'):record.mime?.includes('ogg')?'ogg':'webm';
 async function remove(){if(!confirm('Permanently delete this local recording?'))return;try{await deleteRecording(record.id);refresh();}catch(e){setError(e.message);}}
 return <article className="offline-panel"><h3>{record.title}</h3><p>{new Date(record.createdAt).toLocaleString()} · {record.duration}s · {record.kind}</p><div className="offline-actions"><button className="btn btn-outline btn-sm" onClick={()=>setMode('listen')}>Listen only</button>{record.kind==='video'&&<><button className="btn btn-outline btn-sm" onClick={()=>setMode('muted')}>Watch muted</button><button className="btn btn-outline btn-sm" onClick={()=>setMode('full')}>Full review</button></>}<button className="btn btn-ghost btn-sm" onClick={()=>setMode('closed')}>Close player</button><button className="btn btn-ghost btn-sm" onClick={remove}>Delete</button></div>
 {mode!=='closed'&&url&&<>{record.kind==='video'&&mode!=='listen'?<video key={mode} src={url} controls muted={mode==='muted'}/>:<audio key={mode} src={url} controls/>}<a className="btn btn-outline btn-sm" href={url} download={record.id+'.'+ext}>Export original</a></>}
 {error&&<p role="alert">{error}</p>}</article>;
}
export default function Library(){
 const [records,setRecords]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[query,setQuery]=useState(''),[kind,setKind]=useState('all');
 async function refresh(){try{setRecords((await listRecordings()).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));setError('');}catch(e){setError(e.message);}finally{setLoading(false);}}
 useEffect(()=>{void refresh();},[]);
 const visible=records.filter(x=>(kind==='all'||x.kind===kind)&&x.title.toLowerCase().includes(query.toLowerCase()));
 return <section><div className="offline-page-intro"><div><span className="offline-eyebrow">PRIVATE LIBRARY</span><h1>Local recordings</h1><p>Listen → watch muted → review the full recording. Revisit after 24 hours.</p></div></div><div className="offline-panel"><div className="offline-actions"><label className="offline-search" style={{flex:1,flexDirection:'row',alignItems:'center'}}><Search size={16}/><input style={{border:0,padding:0}} aria-label="Search recordings" placeholder="Search recordings…" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Recording type" className="select select-sm" style={{width:'auto'}} value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All recordings</option><option value="video">Video</option><option value="audio">Audio</option></select><button className="btn btn-outline btn-sm" onClick={refresh}><RefreshCw size={14}/> Refresh</button></div></div>{error&&<p role="alert">{error}</p>}{loading?<p>Loading…</p>:visible.length?visible.map(record=><Entry key={record.id} {...{record,refresh}}/>):<div className="offline-panel"><h3>{records.length?'No matching recordings':'No recordings yet'}</h3><p>{records.length?'Try another search or filter.':'Your saved audio and video sessions will appear here.'}</p></div>}</section>;
}
