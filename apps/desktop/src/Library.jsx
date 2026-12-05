import React,{useEffect,useState} from 'react';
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
 const [records,setRecords]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 async function refresh(){try{setRecords((await listRecordings()).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));setError('');}catch(e){setError(e.message);}finally{setLoading(false);}}
 useEffect(()=>{void refresh();},[]);
 return <section><h2>Local recordings</h2><p>Listen → watch muted → review the full recording. Revisit after 24 hours.</p>{error&&<p role="alert">{error}</p>}{loading?<p>Loading…</p>:records.length?records.map(record=><Entry key={record.id} {...{record,refresh}}/>):<p>No recordings yet.</p>}</section>;
}
