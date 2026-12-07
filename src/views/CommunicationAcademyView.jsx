import FavouriteButton,{FavouriteHeading} from '../components/ui/FavouriteButton.jsx';
import {ScrollSelectionList,ScrollSelectionRow} from '../components/motion/ScrollSelectionList.jsx';
import {WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import React,{useEffect,useState,useRef} from 'react';
import {ArrowRight,Check,Mic,Eye,Presentation,BookOpen,Camera} from 'lucide-react';
import {Panel} from '../components/ui/Panel.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import {journeyRequest,FieldSelect,Notes,Options,ListenButton,PracticeTimer,choices} from '../features/journey/JourneyControls.jsx';
import '../styles/learning-journey.css';
import MovementGuide from '../features/coaching/MovementGuide.jsx';
import {AnimatedSegmentedControl} from '../components/motion/PremiumMotion.jsx';
const modes={
 'body-language':['body','Body Language Studio','Practice comfortable posture, purposeful gestures, expressions and visual connection.'],
 presentations:['presentation','Presentation Skills','Rehearse structured talks, slide explanations and audience questions.'],
 listening:['listening','Listening Academy','Listen, understand the message and answer an evidence-based question.'],
 'conversation-practice':['conversation','Conversation Practice','Practice listening, responding, clarifying and resolving disagreements.'],
 'vocal-delivery':['delivery','Vocal Delivery','Develop comfortable vocal variety, intentional pauses and meaningful emphasis.']
};
const bands=['Foundation','Intermediate','Advanced'];
export default function CommunicationAcademyView({view,connected,onPractice,onVideoPractice,navigate}){
 const [kind,title,description]=modes[view], [data,setData]=useState(null),[error,setError]=useState(''),[selected,setSelected]=useState(null),[query,setQuery]=useState(''),[band,setBand]=useState('all'),[revision,setRevision]=useState(0),[saving,setSaving]=useState(false);
 const alive=useRef(true),busy=useRef(false);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{let live=true;setData(null);setError('');journeyRequest('/academy/'+kind,'GET').then(value=>{if(live){setData(value);setBand(value.profile?String(Math.floor(['A1','A2','B1','B2','C1','C2'].indexOf(value.profile.level)/2)):'all');}}).catch(e=>{if(live)setError(e.message);});return()=>{live=false;};},[kind,revision]);
 const items=(data?.items||[]).filter(x=>(band==='all'||String(x.band)===band)&&[x.title,x.instruction,x.action,x.question].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase()));
 const current=items.find(x=>x.id===selected)||items[0],result=data?.progress?.[current?.id];
 async function save(input){if(busy.current)return;busy.current=true;setSaving(true);setError('');try{const r=await journeyRequest('/academy/'+kind,'POST',{id:current.id,...input});if(alive.current)setData(old=>({...old,progress:{...old.progress,[current.id]:r.result}}));}catch(e){if(alive.current)setError(e.message);}finally{busy.current=false;if(alive.current)setSaving(false);}}
 return <section className="communication-academy">
 <WorkspacePageHeader title={title} description={description} className="journey-header"/>
 <PageHint autoOpen={false} id={'academy-'+kind} title="How to practice" steps={kind==='listening'?['Listen before reading the transcript','Choose the answer and review the explanation','Try summarizing the passage aloud']:['Choose a drill at your level','Rehearse and record using the existing Studio','Review your performance and save a reflection']}/>
 <div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('journey')}>My learning journey <ArrowRight size={15}/></button>{kind==='body'&&<button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation-mirror')}><Eye size={15}/> Open camera mirror</button>}</div>
 {error&&<div className="journey-notice" role="alert">{error} {!data&&<button className="btn btn-outline btn-sm" onClick={()=>setRevision(n=>n+1)}>Retry</button>}</div>}
 {!data&&!error?<ProductLoader variant="inline" label="Loading practice library"/>:data&&<div className="academy-layout">
 <Panel className="journey-panel"><h2>Practice library</h2><SearchField label="Search practice" value={query} onChange={setQuery} placeholder="Search drills…"/><FieldSelect label="Difficulty" value={band} options={choices([['all','All levels'],['0','Foundation'],['1','Intermediate'],['2','Advanced']])} onChange={setBand}/><p className="journey-meta">{items.length} lessons · {Object.values(data.progress||{}).filter(x=>x.done).length} completed today</p><ScrollSelectionList className="academy-list">{items.map(item=><ScrollSelectionRow key={item.id} selected={current?.id===item.id} aria-pressed={current?.id===item.id} onClick={()=>setSelected(item.id)}><span>{item.title}</span>{data.progress?.[item.id]?.done&&<Check size={15}/>}</ScrollSelectionRow>)}</ScrollSelectionList></Panel>
 {current?<AcademyLesson key={current.id} {...{kind,current,result,saving,connected,onPractice,onVideoPractice,save}}/>:<Panel className="journey-panel">No matching drills. Try another level or search.</Panel>}
 </div>}
 </section>;
}
function AcademyLesson({kind,current,result,saving,connected,onPractice,onVideoPractice,save}){
 const [answer,setAnswer]=useState(result?.answer??null),[reflection,setReflection]=useState(result?.reflection||''),[showText,setShowText]=useState(result?.mode==='reading'),[outline,setOutline]=useState({opening:'',points:'',close:''}),[stage,setStage]=useState('learn');
 const visual=kind==='body'||kind==='presentation';
 return <Panel className="journey-panel studio-reveal"><span className="journey-kicker">{bands[current.band]} · {kind==='listening'?'Comprehension':'Guided practice'}</span><FavouriteHeading kind={kind==='listening'?'listening':'communication'} item={current}/>
 {visual&&<AnimatedSegmentedControl ariaLabel="Lesson workspace" value={stage} onChange={setStage} items={[{value:'learn',label:'Learn & observe',icon:BookOpen},{value:'practice',label:'Practice',icon:Camera},{value:'review',label:'Review',icon:Check}]}/>}
 {kind==='listening'?<><ListenButton text={current.passage}/><p>{current.question}</p><Options options={current.options} value={answer} onChange={setAnswer} disabled={result?.done||saving}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={!connected||answer===null||result?.done} onClick={()=>save({answer,mode:showText||result?.mode==='reading'?'reading':'listening'})}>Check answer</AsyncButton>{!result&&!showText&&<button className="btn btn-outline btn-sm" onClick={()=>setShowText(true)}>Use reading alternative</button>}{(result||showText)&&<div className="journey-example studio-reveal"><p>{current.passage}</p>{result&&<p><strong>{result.correct?'Correct':'Try again'}</strong> · {result.explanation} · {result.mode==='reading'?'Reading alternative':'Reference speech comprehension'}</p>}</div>}<button className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Listening retell',prompt:'Summarize the main idea of '+current.title+' in your own words.'})}><Mic size={15}/> Retell aloud</button></>:<>
 {(!visual||stage==='learn')&&<><p>{current.instruction}</p>{current.example&&<div className="journey-example"><h3>Worked example</h3><p>{current.example}</p></div>}{current.source&&<p className="journey-meta">{current.source} · original practice material</p>}{visual&&<MovementGuide lessonId={current.id}/>}<div className="journey-example"><h3>Practice action</h3><p>{current.action}</p></div>{visual&&<button type="button" className="btn btn-primary" onClick={()=>setStage('practice')}>Start guided practice <ArrowRight size={15}/></button>}</>}
 {(!visual||stage==='practice')&&<>
 {kind==='body'&&<ol className="journey-steps"><li>Try the movement in a mirror without forcing a pose.</li><li>Record the same explanation using the chosen visual cue.</li><li>Watch without sound, compare and choose one change.</li></ol>}
 {kind==='presentation'&&<div className="journey-fields"><h3>Rehearsal outline</h3><Notes label="Opening and audience" value={outline.opening} onChange={v=>setOutline(o=>({...o,opening:v}))}/><Notes label="Main points and examples" value={outline.points} onChange={v=>setOutline(o=>({...o,points:v}))}/><Notes label="Conclusion and audience action" value={outline.close} onChange={v=>setOutline(o=>({...o,close:v}))}/><p className="journey-meta">These draft notes stay in this workspace until you open the rehearsal. No slide file is required.</p></div>}
 {visual&&<div className="journey-example"><h3>Five-minute rehearsal</h3><ol className="journey-steps"><li>Minute 1: Observe the reference and rehearse slowly.</li><li>Minute 2: Repeat the movement with a short sentence.</li><li>Minutes 3–4: Apply it to the speaking prompt.</li><li>Minute 5: Repeat naturally and notice one improvement.</li></ol><p>{current.action}</p></div>}<PracticeTimer seconds={300}/><button className="btn btn-outline btn-sm" onClick={()=>(kind==='presentation'||kind==='body'?onVideoPractice:onPractice)({mode:kind==='presentation'||kind==='body'?'presentation':'free',label:current.title,prompt:current.action+(kind==='presentation'?' Outline: '+Object.values(outline).filter(Boolean).join(' / '):'')})}><Mic size={15}/> Record this practice</button>
 {visual&&<button type="button" className="btn btn-primary btn-sm" onClick={()=>setStage('review')}>Continue to review <ArrowRight size={15}/></button>}</>}
 {(!visual||stage==='review')&&<><h3>Review your performance</h3><p>{current.review}</p><Notes label="What did you observe, and what will you change?" value={reflection} onChange={setReflection}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={!connected||reflection.trim().length<3||result?.done} onClick={()=>save({reflection})}>Save practice reflection</AsyncButton>
 <p className="journey-meta">Self-review, not an automated body-language or confidence score. Use movements comfortable for your abilities and context.</p></>}</>}
 {result?.done&&<p className="journey-evidence" role="status"><Check size={15} style={{display:'inline'}}/> Practice saved for today.</p>}
 </Panel>;
}
