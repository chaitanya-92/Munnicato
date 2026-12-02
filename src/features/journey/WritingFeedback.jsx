import React,{useRef,useState} from 'react';
import {Sparkles} from 'lucide-react';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import {journeyRequest} from './JourneyControls.jsx';
import {writingAnalysisValues,WRITING_LABELS} from '../../config/writingPractice.js';

export default function WritingFeedback({day,kind,values,field,disabled=false}){
 const fields=writingAnalysisValues(kind,values,field),signature=JSON.stringify(fields);
 const [result,setResult]=useState(null),[pending,setPending]=useState(false),[error,setError]=useState('');
 const lock=useRef(false);
 async function analyze(){
  if(!fields||lock.current)return;lock.current=true;setPending(true);setError('');
  try{const data=await journeyRequest('/writing-analysis','POST',{day,kind,fields,consent:true,...(field?{field}:{})});setResult({signature,...data});}
  catch(e){setError(e.message);}finally{lock.current=false;setPending(false);}
 }
 const fresh=result?.signature===signature;
 const feedback=fresh?result.feedback:null;
 return <section className={"writing-feedback"+(field?" writing-feedback-turn":"")} aria-label={field?"Feedback for "+WRITING_LABELS[field]:"Writing feedback"}>
  <div className="writing-feedback-heading"><div>{!field&&<h3>Writing feedback</h3>}<p className="journey-meta">{field?"Check this reply with AI":"Check spelling, grammar, word choice and natural phrasing."}</p></div><AsyncButton className="btn btn-outline btn-sm" icon={Sparkles} pending={pending} pendingLabel="Checking writing…" disabled={disabled||!fields} onClick={analyze}>{fresh?'Check again':field?'Check answer':'Analyse writing'}</AsyncButton></div>
  <p className="journey-meta">{field?'Optional: Check answer sends this reply and lesson context to the configured AI provider.':'Optional: analysing sends only these language answers and relevant lesson context to the configured AI provider. Saving does not send your text to AI.'} Suggestions are not a grade.</p>
  {error&&<p role="alert" className="journey-meta">{error} You can still save your practice.</p>}
  {result&&!fresh&&<p className="journey-meta" role="status">Your response changed. Analyse again for updated feedback.</p>}
  {feedback&&<div className="writing-feedback-result studio-fade" aria-live="polite"><p>{feedback.summary}</p>
   {feedback.corrections.map((item,i)=><div className="writing-correction" key={i}><span className="journey-meta">{WRITING_LABELS[item.field]} · {item.category}{['natural phrasing','conversation relevance'].includes(item.category)?' (optional)':''}</span><p><strong>Original:</strong> {item.original}</p><p><strong>Suggestion:</strong> {item.better}</p><p>{item.why}</p></div>)}
   {feedback.usage?.length>0&&<div className="journey-example"><strong>Vocabulary usage</strong>{feedback.usage.map((item,i)=><p key={i}><b>{item.term}:</b> {item.comment}</p>)}</div>}
   {Object.keys(feedback.revised||{}).length>0&&<details><summary>Suggested revised version</summary>{Object.entries(feedback.revised).map(([key,value])=><div key={key}><span className="journey-meta">{WRITING_LABELS[key]}</span><p>{value}</p></div>)}</details>}
   <p className="journey-meta">Review suggestions before changing your own answer. Feedback is not saved; your written response is saved separately.</p>
  </div>}
 </section>;
}
