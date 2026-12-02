import React,{useState} from 'react';
import {Check,Trash2} from 'lucide-react';
import {growthTechnique,growthChallenge,growthEntryFields,GROWTH_METRICS,GROWTH_ANCHORS,GROWTH_CHALLENGES,GROWTH_PHASES} from '../../config/growthJournal.js';
import SelectControl from '../../components/ui/SelectControl.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import {saveGrowth,deleteGrowth} from './growthApi.js';

const statusOptions=[{value:'not-started',label:'Not started'},{value:'planned',label:'Plan to try'},{value:'completed',label:'Tried in real life'},{value:'skipped',label:'Skip without penalty'}];
export function entryTitle(entry){
 if(entry.kind==='daily')return 'Day '+entry.id.slice(6)+' · '+(growthTechnique(entry.techniqueId)?.title||'Reflection');
 if(entry.kind==='technique')return growthTechnique(entry.techniqueId)?.title||'Technique';
 if(entry.kind==='challenge')return growthChallenge(entry.challengeId)?.title||'Challenge';
 return 'Personal scorecard';
}
export function TechniqueInfo({technique,brief=false}){
 return <div className="growth-technique-info"><h3>{technique.title}</h3><p>{technique.what}</p>{!brief&&<><p><strong>Why:</strong> {technique.why}</p><p><strong>When:</strong> {technique.when}</p><p className="journey-meta">{technique.frequency}</p></>}<details open={!brief||undefined}><summary>How to practise</summary><ol>{technique.steps.map((step,i)=><li key={i}>{step}</li>)}</ol><div className="growth-example"><strong>Example</strong><p>{technique.example}</p></div>{!brief&&<p className="journey-meta">Research background is listed under Personal growth & reflective learning on the References page.</p>}</details></div>;
}
export function GrowthRatings({ratings,onChange,disabled=false}){
 return <fieldset className="growth-ratings" disabled={disabled}><legend>Self-assessment · last seven days</legend><p className="journey-meta">Rate observable behaviour, not your value as a person. Leave a rating blank if you had no opportunity. These are not validated scores.</p>{GROWTH_METRICS.map(([key,label,anchor])=><div key={key} className="growth-rating-row"><div><strong>{label}</strong><small>{anchor}</small></div><SelectControl label={label+' self-rating'} size="small" value={ratings[key]??0} onChange={v=>onChange(key,v)} disabled={disabled} options={[{value:0,label:'Not rated'},...GROWTH_ANCHORS.map((label,i)=>({value:i+1,label}))]}/></div>)}</fieldset>;
}
export function GrowthComparison({entries}){
 const rated=entries.filter(x=>Object.keys(x.ratings||{}).length).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
 if(!rated.length)return <p className="journey-meta">Save a scorecard to establish your personal baseline.</p>;
 const first=rated[0],last=rated.at(-1);
 return <div className="growth-comparison"><p className="journey-meta">Earliest and latest loaded self-ratings · {first.createdAt.slice(0,10)} to {last.createdAt.slice(0,10)}. Missing ratings are not zero.</p>{GROWTH_METRICS.map(([key,label])=><div key={key} className="growth-comparison-row"><span>{label}</span><strong>{first.ratings[key]??'—'} / 5</strong><span aria-hidden="true">→</span><strong>{last.ratings[key]??'—'} / 5</strong></div>)}</div>;
}
export default function GrowthEntryEditor({kind,techniqueId,challengeId,assignment,entry,onSaved,onDeleted,connected=true,navigate,previous}){
 const [id]=useState(()=>entry?.id||(kind==='daily'?'daily-'+((assignment.cycle-1)*84+assignment.day):globalThis.crypto.randomUUID()));
 const [responses,setResponses]=useState(entry?.responses||{}),[ratings,setRatings]=useState(entry?.ratings||{}),[chosen,setChosen]=useState(entry?.challengeId||challengeId||assignment?.challengeId||''),[status,setStatus]=useState(entry?.challengeStatus||'not-started');
 const [pending,setPending]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(entry||null),[message,setMessage]=useState(''),[confirm,setConfirm]=useState(false);
 const checks=assignment?.checks||[],technique=growthTechnique(techniqueId||assignment?.techniqueId),challenge=growthChallenge(chosen);
 const fields=growthEntryFields(kind,technique?.id,checks);
 const showRatings=kind==='assessment'||(kind==='technique'&&technique?.id==='scorecard')||(kind==='daily'&&checks.length>0);
 const showChallenge=kind==='challenge'||kind==='daily';
 const canSave=connected&&!pending&&(Object.values(responses).some(v=>v.trim())||Object.keys(ratings).length||status!=='not-started');
 const change=(key,value)=>{setResponses(old=>({...old,[key]:value}));setMessage('');};
 function rate(key,value){setRatings(old=>{const next={...old};if(value===0)delete next[key];else next[key]=value;return next;});setMessage('');}
 async function save(){
  if(!canSave)return;setPending(true);setError('');setMessage('');
  try{const result=await saveGrowth(id,{kind,techniqueId:technique?.id,challengeId:showChallenge?chosen:undefined,responses,ratings:showRatings?ratings:{},challengeStatus:showChallenge?status:'not-started',expectedUpdatedAt:saved?.updatedAt||null});setSaved(result.entry);setMessage('Saved privately.');onSaved?.(result.entry);}
  catch(e){setError(e.message);}finally{setPending(false);}
 }
 async function remove(){
  if(!saved||pending)return;setPending(true);setError('');
  try{await deleteGrowth(saved);setSaved(null);setConfirm(false);setMessage('Entry deleted.');setResponses({});setRatings({});setStatus('not-started');onDeleted?.(saved.id);}
  catch(e){setError(e.message);}finally{setPending(false);}
 }
 return <div className="growth-editor">
  {kind==='daily'&&<><p className="journey-meta">Cycle {assignment.cycle} · Day {assignment.day} · {GROWTH_PHASES[assignment.phase]}{assignment.minutes?' · '+assignment.minutes+' min reserved':''}</p>{checks.length>0&&<p className="growth-example"><strong>{checks.join(' · ')}</strong></p>}<TechniqueInfo technique={technique} brief/><p className="growth-example"><strong>Today’s exercise:</strong> {technique.fields.slice(0,2).map(([,label])=>label).join(' ')}</p></>}
  {kind==='technique'&&<TechniqueInfo technique={technique}/>}
  {kind==='assessment'&&<p>Consider your recent communication, compare it with your own baseline and decide what to practise next.</p>}
  {previous&&previous.id!==saved?.id&&<details><summary>Previous saved response · {previous.updatedAt.slice(0,10)}</summary>{Object.entries(previous.responses||{}).filter(([,v])=>v).map(([k,v])=><p key={k}><strong>{growthEntryFields(previous.kind,previous.techniqueId,previous.assignment?.checks||[]).find(([id])=>id===k)?.[1]||k}:</strong> {v}</p>)}</details>}
  {showChallenge&&<section className="growth-challenge-block"><h3>{kind==='daily'?'Today’s optional challenge':challenge?.title}</h3>{kind==='daily'&&<SelectControl label="Choose a real-world challenge" value={chosen} onChange={v=>{setChosen(v);setStatus('not-started');change('challengeReflection','');}} options={GROWTH_CHALLENGES.filter(x=>x.phase<=(assignment.maxPhase??assignment.phase)||x.id===chosen).map(x=>({value:x.id,label:x.title}))}/>}<p>{challenge?.action}</p>{kind==='daily'&&assignment.deliveryGuide&&<p className="journey-meta">{assignment.deliveryGuide}</p>}<p className="journey-meta">{challenge?.reflection}</p><SelectControl label="Challenge status" value={status} options={statusOptions} onChange={v=>{setStatus(v);setMessage('');}}/>{navigate&&challenge&&<button type="button" className="btn btn-outline btn-sm" onClick={()=>navigate(challenge.route)}>Open related learning section (save first)</button>}<small>Choose a safe, appropriate activity. You can repeat, adapt or skip it without affecting your training completion.</small></section>}
  {fields.map(([key,label])=><label className="journey-field" key={key}>{label}<textarea maxLength={1500} rows={kind==='daily'?2:3} value={responses[key]||''} onChange={e=>change(key,e.target.value)} placeholder="Write a short, specific response…" disabled={!connected||pending}/></label>)}
  {showRatings&&<GrowthRatings ratings={ratings} onChange={rate} disabled={!connected||pending}/>}
  <InlineError message={error}/>
  {!connected&&<p className="journey-meta">Connect your account to write and save private entries.</p>}
  <div className="journey-actions"><AsyncButton icon={Check} className="btn btn-primary btn-sm" pending={pending} disabled={!canSave} onClick={save}>Save privately</AsyncButton>{saved&&<button type="button" className="btn btn-outline btn-sm" disabled={pending} onClick={()=>setConfirm(v=>!v)}><Trash2 size={15}/> Delete entry</button>}{message&&<span className="journey-meta studio-fade" role="status">{message}</span>}</div>
  {confirm&&<div className="growth-example" role="group" aria-label="Confirm deletion"><p>Delete this saved entry permanently from your journal?</p><div className="journey-actions"><AsyncButton pending={pending} className="btn btn-error btn-sm" onClick={remove}>Delete permanently</AsyncButton><button type="button" className="btn btn-outline btn-sm" onClick={()=>setConfirm(false)}>Cancel</button></div></div>}
  <p className="journey-meta">Responses are private to your account, stored in Munnicato’s database and not sent to AI providers. Save before switching lessons.</p>
 </div>;
}
