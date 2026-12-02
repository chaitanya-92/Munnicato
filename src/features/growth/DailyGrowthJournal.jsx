import React,{useEffect,useState} from 'react';
import {NotebookPen} from 'lucide-react';
import ProductLoader from '../../components/ui/ProductLoader.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import GrowthEntryEditor from './GrowthEntryEditor.jsx';
import {growthRequest} from './growthApi.js';
import '../../styles/growth-journal.css';

export function useGrowthDaily(connected=true){
 const [data,setData]=useState(null),[loading,setLoading]=useState(connected),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{let live=true;if(!connected){setData(null);setLoading(false);return;}setLoading(true);setError('');growthRequest('/daily').then(value=>{if(live)setData(value);}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[connected,revision]);
 return {data,loading,error,reload:()=>setRevision(n=>n+1),setData};
}
export default function DailyGrowthJournal({day,navigate}){
 const [open,setOpen]=useState(false),[saved,setSaved]=useState(false);
 return <section className="growth-daily"><div className="growth-section-row"><div><h3><NotebookPen size={16}/> The Growth Journal</h3><p className="journey-meta">{day.minutes?.growth?day.minutes.growth+' min reserved · ':''}Optional reflection and real-world exercise. No effect on daily completion.</p></div><button type="button" className="btn btn-outline btn-sm" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?'Close journal':saved?'Revisit reflection':'Open reflection'}</button></div>{open&&<DailyBody day={day} navigate={navigate} onSave={()=>setSaved(true)} onDelete={()=>setSaved(false)}/>}</section>;
}
function DailyBody({day,navigate,onSave,onDelete}){
 const {data,loading,error,reload,setData}=useGrowthDaily();
 if(loading)return <ProductLoader variant="inline" label="Loading private reflection"/>;
 if(error)return <InlineError message={error} onRetry={reload}/>;
 if(!data?.assignment||data.profile?.currentDay!==day.number)return <p className="journey-meta">The current journal assignment is unavailable. Open the Growth Journal to revisit saved entries.</p>;
 return <GrowthEntryEditor key={'daily-'+day.number} kind="daily" assignment={data.assignment} entry={data.current} navigate={navigate} onSaved={entry=>{setData(old=>({...old,current:entry}));onSave();}} onDeleted={()=>{setData(old=>({...old,current:null}));onDelete();}}/>;
}
