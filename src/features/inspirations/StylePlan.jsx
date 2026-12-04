import React,{useEffect,useState} from 'react';
import {Check,ExternalLink,Mic,Video} from 'lucide-react';
import SelectControl from '../../components/ui/SelectControl.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import {ListenButton,journeyRequest} from '../journey/JourneyControls.jsx';
import {SPEAKING_INSPIRATIONS} from '../../config/speakingInspirations.js';
import {STYLE_TRAITS,STYLE_INTENSITIES,STYLE_ACCENTS,defaultStyle,styleAssignment,stylePrompt,styleVoice} from '../../config/speakingStyle.js';
const options=list=>list.map(([value,label])=>({value,label}));
export function StyleSettings({person,plan,onSave,onRemove,saving,disabled}){
 const [draft,setDraft]=useState(()=>plan?.primary===person.id?plan:defaultStyle(person.id));
 const change=(key,value)=>setDraft(p=>({...p,[key]:value}));
 const toggle=trait=>setDraft(p=>({...p,traits:p.traits.includes(trait)?p.traits.filter(x=>x!==trait):[...p.traits,trait]}));
 return <div className="style-settings"><h3>Personalize my training</h3><p>Learn from {person.name} while retaining your own voice. Current and previous assignments stay unchanged.</p>
 <div className="style-traits">{STYLE_TRAITS.map(([id,label])=><label key={id}><input type="checkbox" checked={draft.traits.includes(id)} onChange={()=>toggle(id)}/><span>{label}</span></label>)}</div>
 <div className="style-fields"><SelectControl label="Personalization intensity" value={draft.intensity} options={options(STYLE_INTENSITIES)} onChange={v=>change('intensity',v)}/><SelectControl label="Pronunciation reference" value={draft.accent} options={options(STYLE_ACCENTS)} onChange={v=>change('accent',v)}/></div>
 <details className="daily-grammar-details"><summary>Skill-specific influences</summary><p>Choose a different speaker for an individual skill if desired.</p>{draft.traits.map(id=><div className="style-field" key={id}><span>{STYLE_TRAITS.find(x=>x[0]===id)[1]}</span><SelectControl label={STYLE_TRAITS.find(x=>x[0]===id)[1]+' inspiration'} value={draft.influences?.[id]||person.id} onChange={v=>setDraft(p=>({...p,influences:{...p.influences,[id]:v}}))} options={SPEAKING_INSPIRATIONS.map(p=>({value:p.id,label:p.name}))}/></div>)}</details>
 <p className="inspiration-note">Intensity controls the proportion of future training days with style cues. Grammar, comprehension and placement remain independent. Reference audio uses browser English voices, not a cloned speaker voice.</p>
 <div className="muni-workspace-toolbar"><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={disabled||!draft.traits.length} onClick={()=>onSave(draft)}><Check size={15}/> Apply to my learning plan</AsyncButton>{plan?.primary===person.id&&<button className="btn btn-outline btn-sm" disabled={saving||disabled} onClick={onRemove}>Remove personalization</button>}</div></div>;
}
export function ShadowPractice({person,plan,onPracticeMedia}){
 const p=plan?.primary===person.id?plan:defaultStyle(person.id),style=styleAssignment(p,1,1),text=style.topic+' '+style.cue;
 return <div className="style-settings"><h3>Shadowing Studio</h3><p>Open the original reference. Select a short spoken excerpt in a language you understand. Listen, observe stress and pauses, repeat comfortably, then express the idea independently.</p><a href={style.source.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Open {style.name} reference <ExternalLink size={14}/></a><div className="journey-example"><strong>Original practice prompt (not a speaker quote)</strong><p>{text}</p><ListenButton text={text} voiceUri={styleVoice(p.accent)}/></div><ol className="journey-steps"><li>Listen to a short excerpt and identify one feature.</li><li>Repeat slowly, then at a comfortable speed.</li><li>Record an independent answer and compare clarity and rhythm.</li></ol><div className="muni-workspace-toolbar">{['audio','video'].map(media=><button key={media} className="btn btn-outline btn-sm" onClick={()=>onPracticeMedia({mode:'impromptu',label:'Style practice · '+style.name,prompt:stylePrompt(style)},media)}>{media==='audio'?<Mic size={15}/>:<Video size={15}/>} Record {media}</button>)}</div></div>;
}
export function StyleProgress({connected}){
 const [state,setState]=useState({loading:true,days:[],error:''});
 useEffect(()=>{let live=true;if(!connected){setState({loading:false,days:[],error:''});return;}journeyRequest('/history','GET').then(r=>{if(live)setState({loading:false,days:r.days.filter(d=>d.style),error:''});}).catch(e=>{if(live)setState({loading:false,days:[],error:e.message});});return()=>{live=false;};},[connected]);
 return <div className="style-settings"><h3>Style progress</h3>{state.loading?<p role="status">Loading your style practice…</p>:state.error?<p role="alert">{state.error}</p>:<><p>{state.days.filter(d=>d.completedAt).length} completed inspiration-based days in the latest 84-day history. Compare your own observations rather than a similarity score.</p>{!state.days.length&&<p>No personalized assignments yet. Start your next training day after saving a style plan.</p>}{state.days.map(d=><div key={d.number} className="journey-example"><strong>Day {d.number} · {d.style.name}</strong><p>{STYLE_TRAITS.find(x=>x[0]===d.style.trait)?.[1]} · {d.completedAt?'Completed':'In progress'}</p>{d.priority&&<p>Next improvement: {d.priority}</p>}{d.styleReview&&<p>Self-review: {d.styleReview}</p>}</div>)}</>}</div>;
}
