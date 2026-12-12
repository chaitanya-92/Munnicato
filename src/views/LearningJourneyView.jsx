import PracticeSummary,{RecentPractice} from '../features/journey/PracticeSummary.jsx';
import PrivatePractice from '../features/journey/PrivatePractice.jsx';
import {validDailyMedia} from '../config/flexiblePractice.js';
import {activityCounts,dateInZone,taskResolutionTime} from '../config/journeyFlow.js';
import JourneyRecap from '../features/journey/JourneyRecap.jsx';
import InlineSpeakingRecorder from '../features/journey/InlineSpeakingRecorder.jsx';
import DailyGrowthJournal from '../features/growth/DailyGrowthJournal.jsx';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,Video,Headphones,Eye,FileText,BookOpen,Mic,Repeat,ClipboardCheck} from 'lucide-react';
import {Panel} from '../components/ui/Panel.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import AsyncButton from '../components/ui/AsyncButton.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import {choices,FieldSelect,Notes,Options,JourneySelectionList,ListenButton,PracticeTimer,journeyRequest,LEVEL_OPTIONS,FOCUS_OPTIONS} from '../features/journey/JourneyControls.jsx';
import {CYCLE_DAYS,TASKS as TASK_ORDER,tasksForDay,nextJourneyTask,preparationComplete} from '../config/learningJourney.js';
import DailyTrainingSummary from '../features/journey/DailyTrainingSummary.jsx';
import {DailyTrainingTask,DailyRecordingReport} from '../features/journey/DailyTrainingTasks.jsx';
import {TRAINING_VERSION} from '../config/dailyTraining.js';
import {PRONUNCIATION_PASSAGES} from '../config/pronunciation.js';
import '../styles/learning-journey.css';
import '../styles/speaking-round.css';

const TASK_DETAILS={
 vocabulary:['Vocabulary',BookOpen],expressions:['Expressions & phrases',BookOpen],grammar:['Grammar & common mistakes',FileText],guided:['Comprehension-based speaking',Video],questions:['Question Academy',ClipboardCheck],
 language:['Read, vocabulary & grammar',BookOpen],
 listening:['Listening comprehension',Headphones],
 articulation:['Mouth movement & articulation',Mic],
 skill:['Communication skill practice',ClipboardCheck],
 record:['Five-minute speaking recording',Video],
 review:['Vocal, visual & verbal review',Eye],
 retry:['Final corrective recording',Repeat]
};
const legacyTasks=TASK_ORDER.map(key=>[key,...TASK_DETAILS[key]]);
const validText=v=>typeof v==='string'&&v.trim().length>=3;
const levelNames={A1:'Beginner',A2:'Elementary',B1:'Intermediate',B2:'Upper intermediate',C1:'Advanced',C2:'Proficient'};
const goalOptions=choices([['general','Overall communication'],['professional','Professional and interview skills'],['presentation','Presentation and public speaking'],['social','Everyday conversation']]);
const communicationOptions=choices([['beginning','I struggle to express my ideas'],['developing','I can communicate but want more consistency'],['comfortable','Comfortable in most situations'],['refining','Experienced; refining my delivery']]);
const timeOptions=choices([[45,'45 minutes · Core daily training'],[60,'60 minutes · Recommended'],[90,'90 minutes · Extended practice']]);
function ProfileForm({profile,onSave,onCancel,saving,connected}){
 const [form,setForm]=useState(()=>({level:profile?.level||'unsure',communication:profile?.communication||'developing',goals:profile?.goals||[profile?.goal||'general'],minutes:profile?.minutes||60,focuses:profile?.focuses||[profile?.focus||'language']}));
 const [step,setStep]=useState(0);
 const [questions,setQuestions]=useState(null),[answers,setAnswers]=useState({}),[index,setIndex]=useState(0),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const set=(key,value)=>setForm(old=>({...old,[key]:value}));
 const q=questions?.[index],allAnswered=Boolean(questions?.length&&questions.every(x=>Number.isInteger(answers[x.id])));
 async function openAssessment(){if(loading)return;setLoading(true);setError('');try{const data=await journeyRequest('/placement','GET');if(!data.questions?.length)throw Error('Placement questions are unavailable.');setQuestions(data.questions);setIndex(0);setAnswers({});}catch(e){setError(e.message);}finally{setLoading(false);}}
 return <Panel className="journey-panel">
 <div className="journey-row"><h2>{profile?'Update your training plan':'Create your personal training plan'}</h2><span className="journey-kicker">Step {step+1} of 2</span></div><progress className="progress progress-primary journey-progress" max={2} value={step+1} aria-label="Plan setup progress"/>
 <p>{step===0?'First, understand your starting level. English proficiency and communication ability are separate.':'Choose everything you want to improve. Your daily assignments will rotate through these priorities.'}</p>
 {step===0&&<>
 <div className="journey-grid"><FieldSelect label="English level" value={form.level} options={LEVEL_OPTIONS} onChange={v=>{set('level',v);setQuestions(null);setAnswers({});}}/><FieldSelect label="Communication ability" value={form.communication} options={communicationOptions} onChange={v=>set('communication',v)}/></div>
 {form.level==='unsure'&&<div className="journey-panel journey-notice"><h3>Not sure where to start?</h3><p>Take an 18-question screening of grammar, vocabulary and short reading, with six optional reference-speech listening questions. The written results recommend a provisional learning band, not an official English level.</p>
 {error&&<p role="alert">{error}</p>}
 {!questions?<AsyncButton className="btn btn-outline btn-sm" pending={loading} disabled={!connected} onClick={openAssessment}>Start placement screening</AsyncButton>:<><div className="journey-row"><span className="journey-kicker">Question {index+1} of {questions.length}</span><span className="journey-meta">{Object.keys(answers).length} answered</span></div><progress className="progress progress-primary journey-progress" max={questions.length} value={Object.keys(answers).length}/>{q.passage&&<ListenButton text={q.passage}/>}<p><strong>{q.question}</strong></p><Options options={q.options} value={answers[q.id]} onChange={answer=>setAnswers(old=>({...old,[q.id]:answer}))}/><div className="journey-actions"><button className="btn btn-outline btn-sm" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button><button className="btn btn-outline btn-sm" disabled={index===questions.length-1||!Number.isInteger(answers[q.id])} onClick={()=>setIndex(i=>i+1)}>Next question</button></div>{q.skill==='listening'&&<button className="btn btn-ghost btn-sm" onClick={()=>{const written=questions.filter(x=>x.skill!=='listening');setQuestions(written);setAnswers(old=>Object.fromEntries(written.filter(x=>Number.isInteger(old[x.id])).map(x=>[x.id,old[x.id]])));setIndex(written.length-1);}}>Finish without listening assessment</button>}{allAnswered&&<p className="journey-evidence">Screening complete. Save your profile to receive the recommended starting band.</p>}</>}
 </div>}
 <div className="journey-actions"><button className="btn btn-primary" disabled={form.level==='unsure'&&!allAnswered} onClick={()=>setStep(1)}>Continue to goals <ArrowRight size={15}/></button>{onCancel&&<button className="btn btn-outline" onClick={onCancel}>Cancel</button>}</div></>}
 {step===1&&<><div className="journey-grid"><FieldSelect label="Communication goals" value={form.goals} options={goalOptions} onChange={v=>set('goals',v)} multiple/><FieldSelect label="Improvement priorities" value={form.focuses} options={FOCUS_OPTIONS} onChange={v=>set('focuses',v)} multiple/><FieldSelect label="Daily practice time" value={form.minutes} options={timeOptions} onChange={v=>set('minutes',v)}/></div>
 <div className="journey-example"><strong>Initial 12-week cycle</strong><p>Training continues beyond 84 completed practice days if needed. The schedule is research-informed, not a guarantee of fluency. Weekly reflection and new speaking tasks help you see your own progress.</p></div>
 <div className="journey-actions"><AsyncButton className="btn btn-primary" pending={saving} disabled={!connected||!form.goals.length||!form.focuses.length||(form.level==='unsure'&&!allAnswered)} onClick={()=>onSave({...form,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,...(form.level==='unsure'?{placementAnswers:answers}:{})})}>{profile?'Save plan':'Create plan & start Day 1'}</AsyncButton><button className="btn btn-outline" disabled={saving} onClick={()=>setStep(0)}>Back to assessment</button>{onCancel&&<button className="btn btn-outline" disabled={saving} onClick={onCancel}>Cancel</button>}</div>
 {profile&&<p className="journey-meta">Updates apply to future assignments; today's exercises and recorded progress stay unchanged.</p>}</>}
 </Panel>;
}
const videoReady=(r,day,min)=>Boolean(r&&(r.kind==='video'||r.mime?.startsWith('video/'))&&r.kind!=='audio'&&Number(r.duration)>=min&&typeof r.transcript==='string'&&r.transcript.trim()&&Date.parse(r.createdAt)>=Date.parse(day.createdAt));
const recordOptions=(records,day,kind)=>records.filter(r=>(day.curriculumVersion===TRAINING_VERSION&&kind==='record'?validDailyMedia(r,day,295)&&r.id!==day.progress.guided?.recordingId:videoReady(r,day,kind==='retry'&&day.number>1?55:295))&&(kind!=='retry'||r.id!==day.progress.record?.recordingId&&Date.parse(r.createdAt)>=Math.max(...legacyTasks.filter(([k])=>k!=='retry').map(([k])=>Date.parse(day.progress[k]?.completedAt)))&&Date.parse(r.createdAt)>Date.parse(day.progress.record?.recordedAt))).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).map(r=>({value:r.id,label:(r.title||'Speaking recording')+' · '+Math.round(r.duration)+'s · '+new Date(r.createdAt).toLocaleString()}));
function RecordTask({kind,day,records,recordsLoading,refreshRecords,onPractice,onReview,save,saving,onPendingChange,inlineBusy}){
 const retry=kind==='retry',p=day.progress,entry=p[kind],min=retry&&day.number>1?55:295,available=recordOptions(records,day,kind);
 const [picked,setPicked]=useState(entry?.recordingId||''),[reflection,setReflection]=useState(entry?.reflection||'');
 const selected=available.some(x=>x.value===picked)?picked:available[0]?.value||'';
 const modern=day.curriculumVersion===TRAINING_VERSION;
 const blocked=retry?(!p.review?.done||!p.record?.done||!preparationComplete(day)):!modern&&!preparationComplete(day)&&!entry?.done&&!available.length;
 const application=' Try to use today’s learned expression and apply the assigned communication technique naturally.';
 const prompt=retry?day.prompt+application+' Apply this correction: '+(p.review?.priority||'Choose one specific improvement.'):day.prompt+application;
 const start=()=>onPractice({mode:'impromptu',label:'Journey Day '+day.number+(retry?' · Corrective take':modern?' · Random topic':' · Five-minute recording'),prompt},'video');
 return <><h3>{retry?'Apply your correction in a new response':modern?'Five-minute speaking challenge':'Speak naturally for five minutes'}</h3><div className="journey-example"><p>{day.prompt}</p><p className="journey-meta">Apply today’s vocabulary, expressions and communication technique where appropriate.</p>{retry&&p.review?.priority&&<p><strong>Correction:</strong> {p.review.priority}</p>}</div>
 {modern&&<p>Take up to one minute to prepare without writing a script. Then speak for five minutes on this unfamiliar topic.</p>}<p>{retry&&day.number>1?'Record a fresh response, at least one minute. Use the remaining practice time to prepare and reflect.':'Aim for five minutes. Beginners can divide the time into short prompted answers and natural pauses.'} {modern?'Recording is optional; audio or video requires a saved transcript.':'Your saved video must contain a transcript.'} A few seconds of capture-clock tolerance are allowed.</p>
 {blocked&&<p className="journey-notice">{retry?'Complete the other daily activities before your final corrective recording.':'Finish the assigned preparation activities first.'}</p>}
 {modern&&!retry&&<PrivatePractice kind="record" entry={entry} save={save} saving={saving} disabled={inlineBusy} seconds={300}/>}
 {(!entry?.done||modern&&!retry&&entry.practiceMode&&!entry.recordingId)&&<><InlineSpeakingRecorder videoOnly={!modern||retry} disabled={blocked} limit={300} min={min} title={'Journey Day '+day.number} mode="impromptu" prompt={prompt} canLink={!retry||validText(reflection)} saving={saving} onPendingChange={onPendingChange} onSaved={async record=>{const ok=await save({recordingId:record.id,...(retry?{reflection}:{})});refreshRecords?.();return ok;}}/>{!inlineBusy&&<details className="daily-grammar-details"><summary>Link an existing saved {modern&&!retry?'audio or video':'video'} instead</summary><div className="journey-actions"><button className="btn btn-outline btn-sm" disabled={recordsLoading} onClick={refreshRecords}>Refresh saved recordings</button></div><FieldSelect label="Link a qualifying saved recording" value={selected} options={available} onChange={setPicked} disabled={blocked||recordsLoading}/><p className="journey-meta">Return here after saving the video, then link it to this assignment. Original media stays in your Google Drive.</p>{!available.length&&!recordsLoading&&<p>No qualifying videos have been loaded yet (minimum {min}s with transcript).</p>}{retry&&<><div className="journey-actions"><button className="btn btn-outline btn-sm" disabled={!records.some(r=>r.id===p.record?.recordingId)} onClick={()=>onReview(records.find(r=>r.id===p.record.recordingId))}>Review first attempt</button><button className="btn btn-outline btn-sm" disabled={!selected} onClick={()=>onReview(records.find(r=>r.id===selected))}>Review corrective take</button></div><Notes label="Compare the two recordings: what changed, and what still needs work?" value={reflection} onChange={setReflection}/></>}<AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={blocked||!selected||(retry&&!validText(reflection))} onClick={()=>save({recordingId:selected,...(retry?{reflection}:{})})}>Verify recording and complete</AsyncButton></details>}{retry&&<Notes label="Compare the two recordings" value={reflection} onChange={setReflection}/>}</>}
 {entry?.done&&<><p className="journey-evidence">{entry.recordingId?'Saved recording verified · '+Math.round(entry.duration)+' seconds · transcript present.':entry.evidence}</p>{records.find(r=>r.id===entry.recordingId)&&<button className="btn btn-outline btn-sm" onClick={()=>onReview(records.find(r=>r.id===entry.recordingId))}>Open linked recording</button>}</>}
 {retry&&entry?.done&&entry.reflection&&<p className="journey-evidence">Your comparison: {entry.reflection}</p>}
 {retry&&entry?.done&&p.record?.recordingId&&<button className="btn btn-outline btn-sm" disabled={!records.some(r=>r.id===p.record.recordingId)} onClick={()=>onReview(records.find(r=>r.id===p.record.recordingId))}>Compare with first attempt</button>}
 </>;
}
function ReviewTask({day,records,recordsLoading,refreshRecords,onReview,save,saving}){
 const entry=day.progress.review;
 const [notes,setNotes]=useState(()=>({vocal:entry?.vocal||'',visual:entry?.visual||'',verbal:entry?.verbal||'',priority:entry?.priority||entry?.reflection||'',styleReview:entry?.styleReview||'',focus:day.nextFocus||day.focus}));
 const modern=day.curriculumVersion===TRAINING_VERSION;
 const reviewId=!modern&&day.reviewRecordingId&&records.some(r=>r.id===day.reviewRecordingId)?day.reviewRecordingId:day.progress.record?.recordingId;
 const record=records.find(r=>r.id===(entry?.recordingId||reviewId));
 const update=(key,value)=>setNotes(old=>({...old,[key]:value}));
 if(modern&&(!record||record.kind==='audio'||record.mime?.startsWith('audio/')))return <><h3>Reflect on today's practice</h3><p>Review what you learned and choose a priority for tomorrow. Video is not required.</p>{record&&<><DailyRecordingReport {...{record,day}}/><button className="btn btn-outline btn-sm" onClick={()=>onReview(record)}>Listen to saved recording</button></>}<Notes label="One thing to improve next time" value={notes.priority} onChange={v=>update('priority',v)}/><FieldSelect label="Next day's priority" value={notes.focus} options={FOCUS_OPTIONS} onChange={v=>update('focus',v)}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={!validText(notes.priority)||entry?.reflection===notes.priority&&notes.focus===day.nextFocus} onClick={()=>save({practiceMode:'reflection',reflection:notes.priority,focus:notes.focus})}>Save reflection</AsyncButton>{entry?.done&&<p className="journey-evidence">{entry.evidence}</p>}</>;
 return <><h3>{modern?'Review today’s final video':day.number===1?'Day 1 · Observe your first attempt':'Review your previous speaking session'}</h3><p>{modern?'Review the audio, muted video and transcript of the final random-topic recording. Then select a priority for tomorrow.':day.number===1?'Today we use same-day self-review for an immediate corrective exercise. Subsequent assignments normally review the previous recorded session.':'Listen without watching, watch silently and read the transcript. Use specific observations instead of judging your personality.'}</p>
 {!record&&<div className="journey-notice">Save and link the required video, or refresh the recording library.<button className="btn btn-outline btn-sm" disabled={recordsLoading} onClick={refreshRecords}>Refresh</button></div>}
 {modern&&<DailyRecordingReport {...{record,day}}/>}
 {[
 ['vocal','Vocal review · audio only','listen','Notice pace, pauses, emphasis and audible clarity.'],
 ['visual','Visual review · muted video','muted','Notice posture, comfortable gaze, relevant gestures and facial expression.'],
 ['verbal','Verbal review · transcript','transcript','Notice grammar, structure and repeated expressions. Verify transcription errors before drawing conclusions.']
 ].map(([key,title,mode,description])=><div key={key} className="journey-example"><h3>{title}</h3><p>{description}</p><button className="btn btn-outline btn-sm" disabled={!record} onClick={()=>onReview({...record,reviewMode:mode,guidedReview:true})}>Open {key} review</button><Notes label="Your observation" value={notes[key]} onChange={v=>update(key,v)}/></div>)}
 {day.style&&<div className="journey-example"><h3>Style self-review · {day.style.name}</h3><p>{day.style.review}</p><Notes label="What did you notice? (optional)" value={notes.styleReview} onChange={v=>update('styleReview',v)}/><p className="journey-meta">Compare your own recording, not similarity to a speaker.</p></div>}
 <Notes label="One specific improvement for your next recording" value={notes.priority} onChange={v=>update('priority',v)} placeholder="For example: pause after the main point, then give a reason."/>
 <FieldSelect label="Next day's priority" value={notes.focus} options={FOCUS_OPTIONS} onChange={v=>update('focus',v)}/>
 <AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={entry?.done||!record||!['vocal','visual','verbal','priority'].every(k=>validText(notes[k]))} onClick={()=>save({...notes,recordingId:record.id})}>Save three-part review</AsyncButton>{entry?.done&&<p className="journey-evidence">Review saved. Your selected priority informs future assignments.</p>}
 </>;
}
function ArticulationTask({day,navigate,save,saving}){
 const entry=day.progress.articulation,[reflection,setReflection]=useState(entry?.reflection||'');
 return <><h3>Five minutes of speech-focused mouth practice</h3><ol className="journey-steps"><li>30 seconds: gently relax jaw and lips.</li><li>60 seconds: say contrasting vowels and consonants at a comfortable pace.</li><li>60 seconds: practice the tongue and lip positions while making the actual sounds.</li><li>60 seconds: say minimal pairs and notice the contrast.</li><li>30 seconds: slowly repeat a tongue twister.</li><li>60 seconds: use the sounds in complete sentences.</li></ol><PracticeTimer seconds={300}/><div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation')}>Sound Academy</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('speech-pairs')}>Minimal pairs</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation-gym')}>Mouth gym</button></div><Notes label="What sound or articulation cue did you practice for five minutes?" value={reflection} onChange={setReflection}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={entry?.done||!validText(reflection)} onClick={()=>save({minutes:5,reflection})}>Confirm five-minute practice</AsyncButton><p className="journey-meta">Self-reported completion. Stop if you experience pain or vocal strain; the aim is intelligible speech, not accent elimination.</p></>;
}
function LanguageTask({day,save,saving,navigate}){
 const {word,revisionWord,revisionWords,phrase,grammar}=day.lessons,entry=day.progress.language;
 const [hidden,setHidden]=useState(false),[sentence,setSentence]=useState(entry?.sentence||''),[recall,setRecall]=useState(entry?.recall||''),[answer,setAnswer]=useState(entry?.answer??null);
 if(!word||!phrase||!grammar)return <p role="alert">The assigned learning material is unavailable. Refresh or contact support.</p>;
 const passage=PRONUNCIATION_PASSAGES[(day.number-1)%PRONUNCIATION_PASSAGES.length];
 return <><h3>Read and understand first</h3><div className="journey-example"><span className="journey-kicker">READ ALOUD · {passage.title}</span><p>{passage.text}</p><p className="journey-meta">Read silently once for meaning, then aloud twice. Pause at punctuation, emphasize key words and summarize the passage in your own words.</p></div><h3>Learn, recall and use the language</h3><div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('vocabulary')}>Vocabulary</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('conversation-toolkit')}>Conversation Toolkit</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('grammar')}>Grammar</button></div><div className="journey-example"><span className="journey-kicker">Assigned word</span><h3>{word.word||word.id}</h3><ListenButton text={word.word||word.id}/>{!hidden&&<><p>{word.meaning}</p><p>{word.example}</p><p className="journey-meta">Read the example aloud, then say your own sentence.</p></>}<button className="btn btn-outline btn-sm" onClick={()=>setHidden(v=>!v)}>{hidden?'Reveal meaning':'Hide meaning and recall'}</button></div>
 {(revisionWords||(revisionWord?[revisionWord]:[])).map(item=><div key={item.id} className="journey-example"><strong>Spaced review: {item.word||item.id}</strong><p>Recall its meaning before revealing the answer.</p><details><summary>Check meaning</summary><p>{item.meaning}</p></details></div>)}
 <div className="journey-example"><span className="journey-kicker">{phrase.section}</span><h3>{phrase.text}</h3><p>{phrase.meaning}</p><p>{phrase.example}</p><p className="journey-meta">Say this expression aloud in a natural response before writing your own sentence.</p></div>
 <Notes label="Recall the word's meaning (and revision word, if assigned)" value={recall} onChange={setRecall}/>
 <Notes label="Write your own sentence using today's expression" value={sentence} onChange={setSentence}/>
 <h3>Grammar · {grammar.category}</h3><p>Choose the correct sentence.</p><Options options={grammar.options} value={answer} onChange={setAnswer} disabled={entry?.done||saving}/>
 {entry&&<p className="journey-evidence">{entry.correct?'Correct.':'Review and try again.'} {entry.explanation} · First attempt: {entry.firstCorrect?'correct':'incorrect'}</p>}
 <AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={entry?.done||answer===null||!validText(sentence)||!validText(recall)} onClick={()=>save({answer,sentence,recall})}>Check and save language practice</AsyncButton><p className="journey-meta">Grammar is graded. Recall and spoken application are learner evidence, not automatic mastery scores.</p></>;
}
function ListeningTask({day,save,saving,navigate}){
 const item=day.lessons.listening,entry=day.progress.listening;
 const [answer,setAnswer]=useState(entry?.answer??null),[reading,setReading]=useState(false);
 if(!item)return <p role="alert">The listening exercise could not load.</p>;
 return <><h3>{item.title}</h3><button className="btn btn-outline btn-sm" onClick={()=>navigate('listening')}>Open Listening Academy</button><p>Listen before reading the passage. Then answer the question.</p><ListenButton text={item.passage}/><p><strong>{item.question}</strong></p><Options options={item.options} value={answer} onChange={setAnswer} disabled={entry?.done||saving}/>{!entry&&!reading&&<button className="btn btn-outline btn-sm" onClick={()=>setReading(true)}>Use reading alternative</button>}{(entry||reading)&&<div className="journey-example"><p>{item.passage}</p>{entry&&<p>{entry.explanation}</p>}</div>}<AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={entry?.done||answer===null} onClick={()=>save({answer,mode:reading||entry?.mode==='reading'?'reading':'listening'})}>Check comprehension</AsyncButton>{entry&&<p className="journey-evidence">{entry.correct?'Correct':'Try again'} · First attempt: {entry.firstCorrect?'correct':'incorrect'} · {entry.mode==='reading'?'Reading alternative':'Comprehension practice with browser reference speech'}</p>}</>;
}
function SkillTask({day,onPractice,navigate,save,saving}){
 const item=day.lessons.skill,entry=day.progress.skill,[reflection,setReflection]=useState(entry?.reflection||'');
 if(!item)return <p role="alert">The assigned skill could not load.</p>;
 const route={body:'body-language',presentation:'presentations',conversation:'conversation-practice',delivery:'vocal-delivery'}[item.kind];
 return <><h3>{item.title}</h3><p>{item.instruction}</p><div className="journey-example"><strong>Action</strong><p>{item.action}</p><strong>Reflect</strong><p>{item.review}</p></div><PracticeTimer seconds={day.minutes.skill*60}/><div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate(route)}>Explore this academy</button><button className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:item.kind==='body'||item.kind==='presentation'?'presentation':'free',label:item.title,prompt:item.action})}>Record the drill</button></div><Notes label="What did you practice? What was clearer, or what still needs work?" value={reflection} onChange={setReflection}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={entry?.done||!validText(reflection)} onClick={()=>save({reflection})}>Save skill reflection</AsyncButton></>;
}
const RecordingComparison=React.lazy(()=>import('../components/RecordingComparison.jsx'));
function JourneyHistory({records,onReview}){
 const [history,setHistory]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const [expanded,setExpanded]=useState(false);
 async function open(){if(expanded){setExpanded(false);return;}setExpanded(true);if(history||loading)return;setLoading(true);setError('');try{const result=await journeyRequest('/history','GET');setHistory(result.days);}catch(e){setError(e.message);}finally{setLoading(false);}}
 return <Panel className="journey-panel journey-history-panel"><div className="journey-header"><h2>Practice history</h2><button className="btn btn-outline btn-sm" onClick={open} aria-expanded={expanded}>{expanded?'Hide history':'View recent training days'}</button></div>{!expanded&&<p className="journey-meta">Review your saved practice, reflections and recording evidence.</p>}{expanded&&<div className="journey-history-entries">{loading&&<ProductLoader variant="inline" label="Loading practice history"/>}{error&&<p role="alert">{error}</p>}{history&&<RecentPractice history={history}/>}{history?.map(d=><div key={d.number} className="journey-example"><div className="journey-row"><strong>Day {d.number} · {d.theme}</strong><small>{d.completedAt?'Completed':d.closedAt?(d.outcome==='missed'?'Missed':'Partially completed'):'In progress'}</small></div>{d.counts&&<p className="journey-meta">{d.counts.completed} completed · {d.counts.skipped} skipped · {d.counts.pending} unfinished</p>}<PracticeSummary day={d}/>{d.priority&&<p>Review priority: {d.priority}</p>}{d.reflection&&<p>Comparison: {d.reflection}</p>}<p className="journey-meta">Grammar first attempt: {d.grammarFirstCorrect===null?'Not assessed':d.grammarFirstCorrect?'Correct':'Incorrect'} · {d.listeningMode==='reading'?'Reading':'Listening'}: {d.listeningFirstCorrect===null?'Not assessed':d.listeningFirstCorrect?'Correct':'Incorrect'}</p>{d.telephoneExchanges>0&&<p className="journey-meta">{d.telephoneExchanges} telephone exchanges practised</p>}<div className="journey-actions">{[d.recordingId,d.retryId].filter(Boolean).map((id,i)=>records.some(r=>r.id===id)&&<button key={id} className="btn btn-outline btn-sm" onClick={()=>onReview(records.find(r=>r.id===id))}>{i===0?'Initial take':'Corrective take'}</button>)}</div></div>)}</div>}</Panel>;
}
function DayComparison({records,day}){
 const [open,setOpen]=useState(false),ids=[day.progress.record?.recordingId,day.progress.retry?.recordingId],pair=ids.map(id=>records.find(r=>r.id===id)).filter(Boolean);
 if(pair.length!==2)return null;
 return <Panel className="journey-panel"><h2>Before and after · Day {day.number}</h2><p>Compare the same practice objective. Changes in speaking rate or fillers alone do not establish improvement.</p><button className="btn btn-outline btn-sm" onClick={()=>setOpen(v=>!v)} aria-expanded={open}>{open?'Hide recording comparison':'Open side-by-side comparison'}</button>{open&&<React.Suspense fallback={<ProductLoader variant="inline" label="Loading comparison"/>}><RecordingComparison records={pair} initialBeforeId={ids[0]} initialAfterId={ids[1]}/></React.Suspense>}</Panel>;
}
export default function LearningJourneyView({connected,records=[],recordsLoading,refreshRecords,onReview,onPractice,navigate,onPendingChange,mode='daily'}){
 const [data,setData]=useState(null),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(''),[edit,setEdit]=useState(false),[active,setActive]=useState(TASK_ORDER[0]),[version,setVersion]=useState(0);
 const alive=useRef(true),lock=useRef(false);
 const [calendarDate,setCalendarDate]=useState('');
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{let live=true;if(!connected){setLoading(false);setData(null);return;}setLoading(true);setError('');journeyRequest('','GET').then(async value=>{if(!live)return;if(value.canAdvance&&value.day){try{value=await journeyRequest('/advance','POST',{day:value.day.number});}catch(e){if(live)setError(e.message);}}if(!live)return;setData(value);setActive(nextJourneyTask(value.day)||'recap');}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[connected,version]);
 const [inlineBusy,setInlineBusy]=useState(false);
 const pendingChange=React.useCallback(value=>{setInlineBusy(value);onPendingChange?.(value);},[onPendingChange]);
 async function mutate(path,method,input){
  if(lock.current)return false;lock.current=true;setSaving(true);setError('');
  try{const value=await journeyRequest(path,method,input);if(!alive.current)return;setData(value);if(path==='/profile'){setEdit(false);if(!data?.profile){setActive(nextJourneyTask(value.day)||tasksForDay(value.day)[0]);if(mode!=='daily')navigate('daily-plan');}}if(path==='/advance'||path==='/upgrade'||path==='/task-status'&&input.skip)setActive(nextJourneyTask(value.day)||'recap');return true;}
  catch(e){if(alive.current)setError(e.message);return false;}finally{lock.current=false;if(alive.current)setSaving(false);}
 }
 const profile=data?.profile,day=data?.day;
 useEffect(()=>{if(!profile?.timezone)return;const tick=()=>setCalendarDate(dateInZone(profile.timezone));tick();const timer=setInterval(tick,30000);window.addEventListener('focus',tick);return()=>{clearInterval(timer);window.removeEventListener('focus',tick);};},[profile?.timezone]);
 const daily=mode==='daily';
 const modern=day?.curriculumVersion===TRAINING_VERSION;
 const TASKS=tasksForDay(day).map(key=>[key,...(modern&&key==='questions'&&day.assignments?.telephoneIds?.length?['Telephonic Conversations',ClipboardCheck]:modern&&key==='guided'&&day.assignments?.telephoneAudio?['Guided telephone rehearsal',Mic]:modern&&key==='record'?['Five-minute speaking practice',Video]:modern&&key==='review'?['Reflect & improve',Eye]:modern&&key==='listening'?['Reading & listening comprehension',Headphones]:TASK_DETAILS[key])]);
 const counts=activityCounts(day,TASKS.map(([key])=>key)),count=counts.completed;
 const complete=!!day&&count===TASKS.length,settled=!!day&&counts.pending===0;
 const newDayAvailable=Boolean(data?.canAdvance||data?.date&&calendarDate>data.date);
 const [allTasks,setAllTasks]=useState(false);
 const content=useRef(null);
 const lastTask=useRef(null);
 useEffect(()=>{
  if(!daily||!day||!content.current)return;
  const task=day.number+':'+active;
  if(lastTask.current&&lastTask.current!==task){
   setAllTasks(false);
   if(window.matchMedia('(max-width: 850px), (max-height: 579px)').matches){
    const root=document.getElementById('home');
    const nav=content.current.previousElementSibling;
    if(root&&nav)root.scrollTop+=nav.getBoundingClientRect().top-root.getBoundingClientRect().top-6;
   }
  }
  lastTask.current=task;
  const list=content.current.previousElementSibling?.querySelector('.journey-task-list');
  const selected=list?.querySelector('[aria-pressed="true"]');
  if(list&&selected&&!allTasks&&list.scrollWidth>list.clientWidth){
   list.scrollLeft+=selected.getBoundingClientRect().left-list.getBoundingClientRect().left-8;
  }
 },[daily,day?.number,active,allTasks]);
 const next=()=>setActive(nextJourneyTask(day)||'recap');
 const skipActivity=async(skip)=>{if(inlineBusy||saving||!day||active==='recap')return;if(skip&&!window.confirm('Skip this activity for today? Saved evidence stays; unsaved text will not be retained. You can resume it today.'))return;await mutate('/task-status','PATCH',{day:day.number,kind:active,skip});};
 const save=input=>mutate('/task','PATCH',{day:day.number,kind:active,...input});
 return <section className={profile&&day&&!edit&&!loading?(daily?"journey-page journey-page--daily":"journey-page journey-page--plan"):"journey-page"}>
 <WorkspacePageHeader title={daily?"Daily Practice":"My Learning Journey"} description={daily?"Start with a conversation or continue your plan.":"Manage your level, goals and long-term training plan."} className="journey-header" actions={daily&&profile?<><button className="btn btn-outline btn-sm" onClick={()=>navigate('journey')}>Manage plan</button><button type="button" className="btn btn-outline btn-sm" onClick={()=>navigate('growth-journal')}>Growth Journal<span className="journal-duration">{day?.minutes?.growth?' · '+day.minutes.growth+' min':''}</span></button><button className="btn btn-outline btn-sm" onClick={()=>navigate('daily-extras')}>Extra practice</button></>:!daily&&profile&&!edit?<button className="btn btn-outline btn-sm" disabled={saving} onClick={()=>setEdit(true)}>Edit learning plan</button>:null}/>
 {!connected&&<p className="journey-notice">Connect your account to save your journey and practice evidence.</p>}
 {error&&<div role="alert" className="journey-notice">{error}{!data&&<button className="btn btn-outline btn-sm" onClick={()=>setVersion(v=>v+1)}>Retry</button>}</div>}
 {loading?<ProductLoader variant="inline" label="Loading your learning journey"/>:data&&(!profile||edit)?<ProfileForm {...{profile,saving,connected}} onSave={input=>mutate('/profile','POST',input)} onCancel={profile?()=>setEdit(false):null}/>:day&&profile&&<>
 {daily?<><DailyTrainingSummary key={day.number} {...{day,count,saving,error,inlineBusy,onPendingChange}} skipped={counts.skipped} total={TASKS.length} save={input=>mutate('/practice','POST',{day:day.number,...input})}/>{day.checkpoint&&<p className="journey-evidence">Weekly checkpoint: use today's unfamiliar speaking prompt and compare your latest recording with an earlier sample.</p>}{!modern&&day.number===1&&<details className="journey-day-notes"><summary>First-day practice guidance</summary><p>Learn, warm up and rehearse, then record, review and make a corrective take.</p></details>}</>:<div className="journey-plan-grid">
 <Panel className="journey-panel journey-plan-progress"><div className="journey-header"><div><span className="journey-kicker">Cycle {day.cycle} · Week {day.week} of {CYCLE_DAYS/7} · Day {day.number}</span><h2>{day.theme}</h2>{day.style&&<p className="journey-meta">Inspired by {day.style.name} · {day.style.phase}</p>}<p className="journey-meta">{day.bandLabel} · {Object.values(day.minutes).reduce((a,b)=>a+b,0)} planned minutes</p></div></div>
 <div className="muni-workspace-counts"><WorkspaceCount label="training day" value={day.number}/><WorkspaceCount label="activities today" value={count+" / "+TASKS.length}/><WorkspaceCount label="cycle day" value={((day.number-1)%CYCLE_DAYS)+1+" / "+CYCLE_DAYS}/></div>
 {day.checkpoint&&<p className="journey-evidence">Weekly checkpoint: compare your latest unfamiliar speaking task with an earlier sample.</p>}
 {!modern&&day.number===1&&<p className="journey-evidence">Day one: learn, rehearse, record, review and make a corrective take. Notice specific changes, rather than assuming improvement.</p>}
 </Panel>
 <Panel className="journey-panel journey-plan-preferences"><h2>Your training preferences</h2>{profile.style&&<div className="journey-actions"><span className="journey-meta">Speaker-inspired plan · {profile.style.intensity}</span><button className="btn btn-outline btn-sm" onClick={()=>navigate('inspirations')}>Manage speaking style</button></div>}<div className="journey-plan-facts"><div><span className="journey-meta">English level</span><strong>{levelNames[profile.level]}</strong></div><div><span className="journey-meta">Daily commitment</span><strong>{profile.minutes} minutes</strong></div></div><div><span className="journey-meta">Goals</span><p>{(profile.goals||[profile.goal]).map(v=>goalOptions.find(o=>o.value===v)?.label||v).join(' · ')}</p></div><div><span className="journey-meta">Priorities</span><p>{(profile.focuses||[profile.focus]).map(v=>FOCUS_OPTIONS.find(o=>o.value===v)?.label||v).join(' · ')}</p></div>
 {profile.placement&&<details className="journey-day-notes"><summary>Placement recommendation: {profile.placement.range}</summary><p>{profile.placement.scope}</p>{profile.placement.listening&&<p>Reference listening: {profile.placement.listening.reduce((sum,x)=>sum+x.correct,0)} / {profile.placement.listening.reduce((sum,x)=>sum+x.total,0)} correct (not a standardized score).</p>}</details>}
 <div className="journey-actions"><button className="btn btn-primary btn-sm" onClick={()=>navigate('daily-plan')}>Open today's practice <ArrowRight size={15}/></button></div>
 </Panel>
 <JourneyHistory key={day.number+':'+count} records={records} onReview={onReview}/>
 
 </div>}

 {daily&&<>{!modern&&!Object.keys(day.progress||{}).length&&<Panel className="journey-panel"><h2>Try the updated daily training</h2><p>Your current assignment has no saved progress. Switch to the new nine-activity plan without changing your day number.</p><AsyncButton className="btn btn-primary" pending={saving} onClick={()=>mutate('/upgrade','POST',{day:day.number})}>Switch to updated routine</AsyncButton></Panel>}{newDayAvailable&&<Panel className="journey-panel"><div className="journey-row"><div><h2>A new daily plan is available</h2><p>Your saved work stays in history. Unsaved text in this activity will not be carried over.</p></div><AsyncButton className="btn btn-primary" pending={saving} disabled={inlineBusy} onClick={()=>mutate('/advance','POST',{day:day.number})}>Start today's training <ArrowRight size={15}/></AsyncButton></div></Panel>}<PageHint autoOpen={false} id="journey" title="How to follow your journey" steps={modern?['Start speaking opens a short conversation. Try the follow-up and compare your two answers.','Mark words and expressions Again to practise them on a later day. Choose any activity or skip it for today.','Finish with the speaking challenge and a reflection. Recording is optional. Review the daily recap to see what you saved.']:['Start with reading, vocabulary, grammar and listening','Warm up your articulation and practise the assigned communication skill','Record, review and finish with a corrective take']}/>
 <div className="journey-layout">
 <Panel className="journey-panel daily-task-navigation" data-expanded={allTasks}><div className="journey-row"><h2>Today's training</h2><button type="button" className="btn btn-ghost btn-sm daily-expand" onClick={()=>setAllTasks(!allTasks)} aria-expanded={allTasks}>{allTasks?'Collapse':'All activities'}</button></div><JourneySelectionList className="journey-task-list" itemClassName="journey-task-button" ariaLabel="Today's training activities" value={active} disabled={inlineBusy||saving} onChange={key=>{if(!inlineBusy&&!saving){setAllTasks(false);setActive(key);}}} items={TASKS.map(([key,label,Icon],i)=>({value:key,heading:(modern?({0:'01 · Learn & recall',3:'02 · Ask & listen',6:'03 · Apply',8:'04 · Reflect'})[i]:({0:'01 · Learn',2:'02 · Practise',4:'03 · Apply & record'})[i]),content:<><Icon size={16} aria-hidden="true"/><span className="journey-task-label">{label}<br/><small className="journey-meta">{day.minutes[key]} min</small></span>{day.progress[key]?.done?<Check size={16} aria-label="Completed"/>:day.progress[key]?.skipped?<small className="journey-skip-label">Skipped</small>:null}</>})).concat([{value:'recap',heading:modern?'05 · Recap':undefined,content:<><BookOpen size={16}/><span className="journey-task-label">Daily recap<br/><small className="journey-meta">Review today's learning</small></span></>}])}/>{inlineBusy&&<p className="journey-meta">Finish or discard your recording before switching activities.</p>}<p className="journey-meta daily-skip-hint">Skip an activity if needed, or return to it today. A fresh plan opens on a new calendar day.</p></Panel>
 <Panel ref={content} className="journey-panel daily-task-content" data-no-word-lookup={active==='review'?true:undefined} key={day.number+':'+active}>
 {active==='recap'?<JourneyRecap day={day} tasks={TASKS} counts={counts} onOpen={setActive} saving={saving} onFinish={()=>mutate('/finish','POST',{day:day.number})}/>:<><div className="journey-row"><span className="journey-kicker">Activity {TASKS.findIndex(([key])=>key===active)+1} of {TASKS.length} · {day.minutes[active]} minutes</span>{!day.progress[active]?.done&&!day.progress[active]?.skipped&&<button className="btn btn-outline btn-sm" disabled={saving||inlineBusy} onClick={()=>skipActivity(true)} title="Skip for today; saved evidence is retained, unsaved text is not saved">Skip for today</button>}</div>
 <h2>{TASKS.find(([key])=>key===active)?.[1]}</h2>
 {day.progress[active]?.skipped&&!day.progress[active]?.done?<div className="journey-notice"><p>Skipped for today. This does not count as completed. You can resume before starting the next day.</p><button className="btn btn-primary btn-sm" disabled={saving} onClick={()=>skipActivity(false)}>Resume activity</button><button className="btn btn-outline btn-sm" onClick={next}>Next activity</button></div>:<>
 {day.style&&['vocabulary','expressions','articulation','questions','guided','record','review'].includes(active)&&<details className="daily-grammar-details"><summary>Style focus · {day.style.name}</summary><p>{day.style.cue}</p><p>{day.style.observe}</p><a href={day.style.source.url} target="_blank" rel="noopener noreferrer">Open reference: {day.style.source.title}</a><p className="journey-meta">Original technique-based exercises; not an accent similarity assessment.</p></details>}
 {(active==='record'||active==='retry')&&<RecordTask kind={active} {...{day,records,recordsLoading,refreshRecords,onPractice,onReview,save,saving,onPendingChange:pendingChange,inlineBusy}}/>}
 {active==='review'&&<><ReviewTask {...{day,records,recordsLoading,refreshRecords,onReview,save,saving}}/><DailyGrowthJournal day={day} navigate={navigate}/></>}
 {modern&&active!=='record'&&active!=='review'&&<DailyTrainingTask kind={active} {...{day,save,saving,navigate,records,recordsLoading,refreshRecords,onPractice,onReview,onPendingChange:pendingChange,inlineBusy}}/>}
 {!modern&&active==='articulation'&&<ArticulationTask {...{day,navigate,save,saving}}/>}
 {!modern&&active==='language'&&<LanguageTask {...{day,save,saving,navigate}}/>}
 {!modern&&active==='listening'&&<ListeningTask {...{day,save,saving,navigate}}/>}
 {!modern&&active==='skill'&&<SkillTask {...{day,navigate,onPractice,save,saving}}/>}
 {modern&&!day.progress[active]?.done&&!day.progress[active]?.skipped&&<div className="journey-actions"><button className="btn btn-outline btn-sm" disabled={saving||inlineBusy} onClick={()=>setActive('recap')}>Finish for now · Open recap</button><button className="btn btn-outline btn-sm" disabled={saving||inlineBusy} onClick={()=>{const index=TASKS.findIndex(([key])=>key===active);setActive(TASKS[index+1]?.[0]||'recap');}}>Continue to next activity <ArrowRight size={15}/></button></div>}
 {day.progress[active]?.done&&<div className="journey-actions"><span className="journey-meta"><Check size={15} style={{display:'inline'}}/> Saved · {day.progress[active].evidence}</span><button className="btn btn-primary btn-sm" disabled={inlineBusy||saving} onClick={next}>{settled?'Open daily recap':'Next activity'} <ArrowRight size={15}/></button></div>}</>}</>}
 </Panel></div>
 {settled&&!newDayAvailable&&active!=='recap'&&<p className="journey-meta">Today's plan is reviewed: {count} completed, {counts.skipped} skipped. Revisit any activity or open the recap. A new plan opens tomorrow.</p>}
 {!modern&&complete&&<DayComparison key={day.number} records={records} day={day}/>}</>}
 </>}
 </section>;
}
