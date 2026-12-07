import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import React,{useState} from 'react';
import {ArrowRight,Mic,Video} from 'lucide-react';
import {QUESTION_SCENARIOS,questionScenario} from '../../config/dailyTraining.js';
import {ListenButton,Notes,FieldSelect} from '../journey/JourneyControls.jsx';
import {Panel} from '../../components/ui/Panel.jsx';
import '../../styles/learning-journey.css';

export default function AskFollowUpPractice({onPracticeMedia}){
 const [id,setId]=useState(QUESTION_SCENARIOS[0].id);
 const [draft,setDraft]=useState(''),[response,setResponse]=useState(''),[revealed,setRevealed]=useState(false);
 const q=questionScenario(id);
 const change=value=>{setId(value);setDraft('');setResponse('');setRevealed(false);};
 const exercise={mode:'free',label:'Ask & follow up · '+id,prompt:'Say this question naturally: '+q.model+' Scenario: '+q.statement+' Ask your own follow-up. Example reply: '+q.reply+' Acknowledge the reply and respond.'};
 return <Panel as="section" className="journey-panel"><h2>Ask & follow up</h2><p>Read the question, say it aloud, then build a new question from what the other person shares. Practise being interested rather than interviewing them.</p>
 <FieldSelect label="Choose a situation" value={id} options={QUESTION_SCENARIOS.map(x=>({value:x.id,label:x.role}))} onChange={change}/>
 <div className="journey-example"><FavouriteHeading kind="question" item={{...q,text:q.model}} title={q.model} as="h3"/><p>{q.purpose}</p><ListenButton text={q.model}/></div>
 <div className="journey-example"><strong>Partner says</strong><p>{q.statement}</p><ListenButton text={q.statement}/></div>
 <Notes label="What would you ask next?" value={draft} onChange={setDraft}/><button className="btn btn-outline btn-sm" disabled={!draft.trim()} onClick={()=>setRevealed(v=>!v)}>{revealed?'Hide reference':'Compare with reference question'}</button>
 {revealed&&<div className="journey-example"><p>{q.followup}</p><strong>Example reply</strong><p>{q.reply}</p><ListenButton text={q.reply}/><Notes label="Acknowledge the reply and respond naturally" value={response} onChange={setResponse}/></div>}
 <div className="journey-actions"><button className="btn btn-primary btn-sm" onClick={()=>onPracticeMedia(exercise,'audio')}><Mic size={15}/> Record audio</button><button className="btn btn-outline btn-sm" onClick={()=>onPracticeMedia(exercise,'video')}><Video size={15}/> Record video</button><button className="btn btn-outline btn-sm" onClick={()=>change(QUESTION_SCENARIOS[(QUESTION_SCENARIOS.findIndex(x=>x.id===id)+1)%QUESTION_SCENARIOS.length].id)}>Next situation <ArrowRight size={15}/></button></div>
 <p className="journey-meta">Optional scripted rehearsal. Drafts are not saved here; saved media remains in your recording library. Assigned question practice is saved in Daily Practice.</p></Panel>;
}
