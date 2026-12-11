import PrivatePractice from '../journey/PrivatePractice.jsx';
import WritingFeedback from '../journey/WritingFeedback.jsx';
import {writingChanged,writingSavePayload} from '../../config/writingPractice.js';
import '../../styles/telephone-conversations.css';
import React,{useState} from 'react';
import {Mic,Check} from 'lucide-react';
import {ListenButton,Notes} from '../journey/JourneyControls.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';

export function TelephoneLesson({item,reviewed=false,onReview,onRecord,compact=false,saving=false,disabled=false}){
 const [show,setShow]=useState(false);
 const [reply,setReply]=useState('');
 return <article className="telephone-lesson">
  <div className="telephone-title"><span className="journey-kicker">{item.category} · {item.level}</span><h2>{item.title}</h2><p>{item.context}</p></div>
  <section className="telephone-example telephone-opening"><h3>What to say</h3><div className="telephone-speech-row"><p className="telephone-line">{item.say}</p><ListenButton compact text={item.say}/></div><small>{item.cue} · Browser reference voice</small></section>
  <section className="telephone-response-section"><h3>Possible natural replies</h3><div className="telephone-replies">{item.replies.map(text=><div key={text}><p>{text}</p><ListenButton compact text={text}/></div>)}</div></section>
  <div className="telephone-reference-grid"><details><summary>Alternatives and register</summary><p><strong>Informal / direct:</strong> {item.informal}</p><p><strong>More formal or considered:</strong> {item.formal}</p><p><strong>Other wording:</strong> {item.alternatives.join(' / ')}</p><small>Choose wording that fits your relationship. Direct expressions can also be suitable in professional calls.</small></details>
  <details><summary>Real-life exchange</summary>{item.dialogue.map((turn,i)=><p key={i}><strong>{turn.speaker}:</strong> {turn.text}</p>)}<ListenButton compact text={item.dialogue.map(x=>x.text).join(' ')}/></details>
  <details><summary>Common mistake and correction</summary><p><strong>Avoid:</strong> {item.mistake}</p><p><strong>Try:</strong> {item.correction}</p><p>{item.cue}</p><ListenButton compact text={item.correction}/></details></div>
  {!compact&&<section className="telephone-example telephone-practice"><h3>Try it yourself</h3><p>{item.exercise}</p><Notes label="Write or say your own reply to the second response" value={reply} onChange={setReply}/><button type="button" className="btn btn-outline btn-sm" onClick={()=>setShow(v=>!v)}>{show?'Hide reference':'Compare with the example'}</button>{show&&<div className="studio-fade"><p>{item.dialogue[2].text}</p><small>This models the first reply; adapt it to the second. There is no single correct response.</small></div>}</section>}
  <div className="journey-actions telephone-lesson-actions">{onRecord&&<button type="button" className="btn btn-outline btn-sm" onClick={()=>onRecord({mode:'free',label:'Telephone · '+item.title,prompt:'Solo rehearsal: '+item.exercise+' Consider these possible replies: '+item.replies.join(' / ')+'. Do not record another person without consent.'})}><Mic size={15}/> Record your response</button>}{onReview&&<button type="button" className={'btn btn-sm '+(reviewed?'btn-outline':'btn-primary')} onClick={()=>onReview(compact?'':reply.trim())} disabled={disabled||saving||reviewed||(!compact&&reply.trim().length<3)}><Check size={15}/>{saving?'Saving…':reviewed?'Practised':'Mark practised'}</button>}</div>
 </article>;
}

export function DailyTelephonePractice({day,save,saving,navigate,onPractice}){
 const items=day.training.telephone,entry=day.progress.questions;
 const reviewed=[...new Set([...(entry?.telephoneIds||[]),...Object.entries(entry?.itemRatings||{}).filter(([,r])=>['again','good','easy'].includes(r)).map(([id])=>id)])];
 const [index,setIndex]=useState(0);
 const [question,setQuestion]=useState(entry?.question||''),[followup,setFollowup]=useState(entry?.followup||''),[response,setResponse]=useState(entry?.response||'');
 const [reveal,setReveal]=useState(false);
 const item=items[index],challenge=items.at(-1),valid=v=>v.trim().length>=3;
 const count=items.filter(x=>reviewed.includes(x.id)).length;
 async function mark(){if(await save({itemKey:item.id,rating:'good'})!==false&&index<items.length-1)setIndex(index+1);}
 return <div className="telephone-daily">
  <p>Practise ten short exchanges aloud. Say the opening, imagine either reply and respond naturally. Use the optional details when you need help.</p>
  <div className="telephone-daily-nav"><strong>{count} / {items.length} exchanges practised</strong><div className="journey-actions"><button className="btn btn-outline btn-sm" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button><span>{index+1} / {items.length}</span><button className="btn btn-outline btn-sm" disabled={index===items.length-1} onClick={()=>setIndex(i=>i+1)}>Next</button></div></div>
  <TelephoneLesson key={item.id} item={item} compact reviewed={reviewed.includes(item.id)} onReview={mark}/>
  <PrivatePractice kind="questions" entry={entry} save={save} saving={saving} seconds={60}/><section className="telephone-example"><h3>Respond without a script</h3><p>{challenge.exercise}</p><Notes label="What would you say first?" value={question} onChange={setQuestion}/><WritingFeedback day={day.number} kind="questions" field="question" values={{question}} disabled={saving}/><p><strong>The other person says:</strong> {challenge.replies[0]}</p><Notes label="Acknowledge and respond to this reply" value={response} onChange={setResponse}/><WritingFeedback day={day.number} kind="questions" field="response" values={{response}} disabled={saving}/><p><strong>Instead, they say:</strong> {challenge.replies[1]}</p><Notes label="How would you respond or follow up in this case?" value={followup} onChange={setFollowup}/><WritingFeedback day={day.number} kind="questions" field="followup" values={{followup}} disabled={saving}/><button className="btn btn-outline btn-sm" disabled={!valid(question)||!valid(response)||!valid(followup)} onClick={()=>setReveal(v=>!v)}>{reveal?'Hide sample':'Compare with a sample'}</button>{reveal&&<div className="studio-fade"><p>{challenge.say}</p><p>{challenge.dialogue[2].text}</p><small>Compare the intent, tone and next step. Your wording may differ.</small></div>}</section>
  <div className="journey-actions"><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={count!==items.length||![question,followup,response].every(valid)||!!entry?.done&&!writingChanged('questions',entry,{question,followup,response})} onClick={()=>save(writingSavePayload('questions',entry,{telephoneIds:reviewed,question,followup,response}))}>{entry?.done?(writingChanged('questions',entry,{question,followup,response})?'Save changes':'Saved'):'Save telephone practice'}</AsyncButton><button className="btn btn-outline btn-sm" onClick={()=>navigate('telephonic-conversations')}>Explore telephone library</button></div>
  <p className="journey-meta">Practice completion is self-reported; responses are not automatically graded. No live call is placed.</p>
 </div>;
}
