import PrivatePractice from './PrivatePractice.jsx';
import {taskResolved,taskResolutionTime} from '../../config/journeyFlow.js';
import {styleVoice} from '../../config/speakingStyle.js';
import InlineSpeakingRecorder from './InlineSpeakingRecorder.jsx';
import {RC_LESSONS} from '../../config/englishAcademy.js';
import ArticulationRecorder from './ArticulationRecorder.jsx';
import DailyGrammarQuiz from './DailyGrammarQuiz.jsx';
import WritingFeedback from './WritingFeedback.jsx';
import {writingChanged,writingSavePayload} from '../../config/writingPractice.js';
import {DailyTelephonePractice} from '../telephone/TelephoneLesson.jsx';
import React,{useRef,useState} from 'react';
import {Mic,Video,Check,ArrowRight} from 'lucide-react';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import {FieldSelect,Notes,Options,ListenButton,PracticeTimer} from './JourneyControls.jsx';
import MouthGuide from '../pronunciation/MouthGuide.jsx';
import '../../styles/pronunciation-studio.css';
import DailyLessonCards from './DailyLessonCards.jsx';
import {SOUND_USAGE} from '../../config/realLifeLessons.js';
import {SOUND_LESSONS} from '../../config/pronunciation.js';

const valid=value=>typeof value==='string'&&value.trim().length>=3;
const preparation=['vocabulary','expressions','grammar','articulation','listening'];
const recordTime=r=>Date.parse(r.createdAt);
function Submit({saving,disabled,children,onClick}){return <AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={disabled} onClick={onClick}>{children}</AsyncButton>;}
function Launch({onPractice,prompt,label,disabled=false,mode='free'}){
 return <div className="journey-actions"><button className="btn btn-primary btn-sm" disabled={disabled} onClick={()=>onPractice({mode,label,prompt},'video')}><Video size={15}/> Record video</button><button className="btn btn-outline btn-sm" disabled={disabled} onClick={()=>onPractice({mode,label,prompt},'audio')}><Mic size={15}/> Record audio</button></div>;
}
function WordPractice({day,kind,save,saving,navigate}){
 const entry=day.progress[kind],unit=day.training.unit,isWord=kind==='vocabulary';
 const [hidden,setHidden]=useState(false),[reflection,setReflection]=useState(entry?.reflection||'');
 const list=isWord?day.training.lessonSet?.words:day.training.lessonSet?.expressions;
 const fallback=(isWord?unit.words:unit.expressions).map(([text,meaning])=>isWord?{word:text,meaning}:{text,meaning});
 const revision=day.lessons?.revisionWords||[];
 return <><h3>{isWord?'Read, pronounce and recall today’s words':'Read and speak natural expressions'}</h3><p>Review each item with Again, Got it or Easy. Your choices save immediately. Skip any item or expand its examples; written practice is optional.</p>
 <button className="btn btn-outline btn-sm" onClick={()=>setHidden(v=>!v)}>{hidden?'Reveal meanings':'Hide meanings for recall'}</button>
 <DailyLessonCards items={list||fallback} kind={kind} hidden={hidden} voiceUri={styleVoice(day.style?.accent)} ratings={entry?.itemRatings} onRate={(itemKey,rating)=>save({itemKey,rating})} saving={saving}/>
 {isWord&&revision.length>0&&<><h3>Spaced review</h3>{revision.map(w=><div className="journey-example" key={w.id}><strong>{w.word}</strong><details><summary>Recall and check meaning</summary><p>{w.meaning}</p></details></div>)}</>}
 <details className="daily-grammar-details"><summary>Optional written practice and AI feedback</summary><Notes label={isWord?'Recall at least two meanings. Write an original sentence about your own life.':'Imagine a real conversation with a friend, relative, classmate or colleague. Say and write two original sentences using today’s expressions.'} value={reflection} onChange={setReflection}/>
 <div className="journey-actions"><Submit saving={saving} disabled={!valid(reflection)||!!entry?.done&&!writingChanged(kind,entry,{reflection})} onClick={()=>save(writingSavePayload(kind,entry,{reflection}))}>{entry?.done?(writingChanged(kind,entry,{reflection})?'Save changes':'Saved'):'Save practice'}</Submit><button className="btn btn-outline btn-sm" onClick={()=>navigate(isWord?'vocabulary':'conversation-toolkit')}>Explore library</button></div><WritingFeedback day={day.number} kind={kind} values={{reflection}} disabled={saving}/><p className="journey-meta">Written recall and spoken practice are learner-reported; not an automatic pronunciation or mastery assessment.</p></details></>;
}
function GrammarPractice({day,save,saving,navigate,records}){
 const g=day.training.grammar,entry=day.progress.grammar;
 const previous=records.filter(r=>recordTime(r)<Date.parse(day.createdAt)&&r.analysis?.corrections?.length).sort((a,b)=>recordTime(b)-recordTime(a))[0];
 return <><h3>{g.title}</h3><div className="journey-example"><strong>When to use it</strong><p>{g.explanation}</p></div>
 {g.usage&&<details className="daily-grammar-details"><summary>Real-life usage · {g.usage.situation}</summary>{g.usage.examples.map(example=><p key={example}>{example}</p>)}<ListenButton compact text={g.usage.examples.join(' ')}/></details>}
 <button className="btn btn-outline btn-sm" onClick={()=>navigate('grammar-lessons')}>Learn grammar from scratch</button><DailyGrammarQuiz quiz={g.quiz||[]} entry={entry} save={save} saving={saving}/>
 {entry?.sentence&&<details className="daily-grammar-details"><summary>Your previous written practice</summary><p>{entry.sentence}</p></details>}
 {previous&&<details className="daily-grammar-details"><summary>My mistakes · previous transcript suggestions</summary><p className="journey-meta">Verify the transcription and intended meaning first. These are AI suggestions, not confirmed errors.</p>{previous.analysis.corrections.slice(0,3).map((c,i)=><div key={i} className="journey-example"><p><strong>Original:</strong> {c.original}</p><p><strong>Try:</strong> {c.better}</p><p>{c.why}</p><ListenButton compact text={c.better}/></div>)}</details>}
 <div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('grammar-mistakes')}>Common mistakes library</button></div></>;
}
function MouthPractice({day,save,saving,navigate,records,refreshRecords,onReview,onPendingChange}){
 const sound=SOUND_LESSONS[(day.number-1)%SOUND_LESSONS.length];
 return <><h3>Speech-specific articulation and comfortable projection</h3>
 <details className="daily-grammar-details"><summary>Sound guide · {sound.name} /{sound.ipa}/</summary><div className="journey-example daily-mouth-card"><MouthGuide lesson={sound}/><p>Jaw: {sound.jaw} · Lips: {sound.lips}</p><p>Tongue: {sound.tongue}</p><p>{sound.air}</p><p>{sound.words.join(' · ')}</p><ListenButton compact text={sound.sentence}/><p>{sound.sentence}</p>{sound.pairs?.map(pair=><p key={pair.join('-')}>{pair.join(' / ')}</p>)}</div></details>
 <ArticulationRecorder {...{day,save,saving,records,refreshRecords,onReview,onPendingChange}}/>
 <div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation')}>Sound illustrations</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation-mirror')}>Mirror & mic</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('vocal-delivery')}>Vocal delivery</button></div></>;
}
function Comprehension({day,save,saving,navigate}){
 const u=day.training.unit,entry=day.progress.listening,[answer,setAnswer]=useState(entry?.answer??null),[reading,setReading]=useState(entry?.mode==='reading');
 return <><details className="daily-grammar-details"><summary>Learn how to understand a passage</summary><p>{RC_LESSONS[0].rule}</p>{RC_LESSONS[0].steps.map(step=><p key={step}>• {step}</p>)}<p>{RC_LESSONS[0].example}</p><button className="btn btn-outline btn-sm" onClick={()=>navigate('reading-academy')}>Open Reading & VARC Academy</button></details><h3>{u.title}</h3><p>Listen first without reading if you want to practise listening. Otherwise choose reading practice. Then answer, read aloud and prepare to explain the passage.</p><ListenButton text={u.passage}/><button className="btn btn-outline btn-sm" onClick={()=>setReading(true)}>Read passage</button>
 {(reading||entry?.done)&&<div className="journey-example"><p>{u.passage}</p></div>}
 <h3>{u.question}</h3><Options options={u.options} value={answer} onChange={setAnswer} disabled={entry?.done||saving}/>{entry&&<p className="journey-evidence">{entry.correct?'Correct.':'Try again.'} {entry.explanation}</p>}
 <Submit saving={saving} disabled={entry?.done||answer===null} onClick={()=>save({answer,mode:reading?'reading':'listening'})}>Check comprehension</Submit><p className="journey-meta">A reading alternative is recorded separately from listening.</p></>;
}
function Guided({day,records,recordsLoading,refreshRecords,onReview,onPractice,navigate,save,saving,onPendingChange,inlineBusy}){
 const u=day.training.unit,entry=day.progress.guided,skill=day.lessons.skill;
 const [visible,setVisible]=useState(true),[picked,setPicked]=useState(entry?.recordingId||''),[reflection,setReflection]=useState(entry?.reflection||'');
 const phonePrompt=day.training.telephoneRecordingPrompt;
 const required=phonePrompt?[...preparation,'questions']:preparation;
 const ready=true;
 const threshold=Date.parse(day.createdAt);
 const candidates=records.filter(r=>ready&&r.transcript?.trim()&&Number(r.duration)>=55&&recordTime(r)>=threshold&&r.id!==day.progress.record?.recordingId&&(!phonePrompt||r.kind==='audio'||r.mime?.startsWith('audio/'))).sort((a,b)=>recordTime(b)-recordTime(a));
 const selected=candidates.find(r=>r.id===picked)||candidates[0];
 const prompt=(phonePrompt||u.passage+' Explain this passage in your own words: main idea, reason, example, conclusion. '+(skill?.action||'Speak clearly with purposeful pauses.'))+(day.style?' Focus: '+day.style.cue:'');
 return <><h3>{phonePrompt?'Rehearse a telephone exchange':'Read aloud, then explain independently'}</h3><p>{phonePrompt?'Use your own voice to practise both branches of a fictional phone conversation. Listen back for clarity and tone.':'Read the passage aloud with comfortable projection. Hide the passage and explain it in your own words. Practise today’s assigned delivery technique, then review a short excerpt.'}</p><button className="btn btn-outline btn-sm" onClick={()=>setVisible(v=>!v)}>{visible?'Hide passage':'Show passage'}</button>{visible&&<div className="journey-example"><p>{phonePrompt||u.passage}</p></div>}
 {day.style&&<div className="journey-example"><strong>Inspired practice · {day.style.name}</strong><p>{day.style.cue}</p><p>{day.style.exercise}</p><ListenButton compact text={day.style.topic+' '+day.style.cue} voiceUri={styleVoice(day.style.accent)}/><p>{day.style.review}</p></div>}
 <div className="journey-example"><strong>Today’s technique · {skill?.title||'Clear delivery'}</strong><p>{skill?.action||'Speak clearly, pause between ideas and use comfortable posture.'}</p><p>{skill?.review}</p><p>Use video to observe gestures and facial expression; audio is suitable for voice practice.</p></div>
 <PrivatePractice kind="guided" entry={entry} save={save} saving={saving} disabled={inlineBusy} seconds={60}/>
 {(!entry?.done||entry.practiceMode&&!entry.recordingId)&&<><p className="journey-meta">Optional recording: record directly here. Before submitting, add a short reflection below. A saved transcript and at least one minute of speaking are required.</p><InlineSpeakingRecorder audioOnly={!!phonePrompt} disabled={!ready} limit={300} min={55} title={'Guided Day '+day.number} prompt={prompt} canLink={valid(reflection)} saving={saving} onPendingChange={onPendingChange} onSaved={async record=>{const ok=await save({recordingId:record.id,reflection});refreshRecords?.();return ok;}}/>{!inlineBusy&&<details className="daily-grammar-details"><summary>Use an existing qualifying recording instead</summary><button className="btn btn-outline btn-sm" disabled={recordsLoading} onClick={refreshRecords}>Refresh recordings</button><FieldSelect label="Link guided recording" value={selected?.id||''} options={candidates.map(r=>({value:r.id,label:(r.title||'Recording')+' · '+Math.round(r.duration)+'s'}))} onChange={setPicked} disabled={!ready||recordsLoading}/>{selected&&<button className="btn btn-outline btn-sm" onClick={()=>onReview(selected)}>Review selected recording</button>}<Submit saving={saving} disabled={!ready||!selected||!valid(reflection)} onClick={()=>save({recordingId:selected.id,reflection})}>Link existing recording</Submit></details>}</>}
 <Notes label={phonePrompt?"What did you notice about clarity, listening cues and tone?":"What did you notice about clarity, projection or body language?"} value={reflection} onChange={setReflection}/>{entry?.done&&<><p className="journey-evidence">Guided practice saved.</p>{records.find(r=>r.id===entry.recordingId)&&<button className="btn btn-outline btn-sm" onClick={()=>onReview(records.find(r=>r.id===entry.recordingId))}>Review saved recording and analysis</button>}</>}</>;
}
function Questions({day,save,saving,navigate,onPractice}){
 const q=day.training.question,entry=day.progress.questions;
 const [question,setQuestion]=useState(entry?.question||''),[followup,setFollowup]=useState(entry?.followup||''),[response,setResponse]=useState(entry?.response||'');
 const practiceRef=useRef(null);
 const values={question,followup,response};
 const jump=()=>{practiceRef.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});practiceRef.current?.focus({preventScroll:true});};
 return <><div className="daily-grammar-heading"><h3>Learn ten ways to ask better questions</h3><button type="button" className="btn btn-outline btn-sm" onClick={jump}>Jump to practice <ArrowRight size={14}/></button></div><p>Read the examples, say each question aloud and adapt it to everyday conversations.</p>
 <DailyLessonCards items={day.training.lessonSet?.questionTypes||[]} kind="questions" voiceUri={styleVoice(day.style?.accent)} ratings={entry?.itemRatings} onRate={(itemKey,rating)=>save({itemKey,rating})} saving={saving}/>
 <PrivatePractice kind="questions" entry={entry} save={save} saving={saving} seconds={60}/><section className="daily-conversation" aria-label="Conversation practice" ref={practiceRef} tabIndex={-1}>
 <div className="daily-grammar-heading"><h3>Practise a real-life conversation</h3><span className="journey-meta">{Object.values(values).filter(valid).length} / 3 responses</span></div>
 <p>{q.role} Write short, natural replies. Compare examples or check each answer as you go. The partner messages are scripted, not live AI replies.</p>
 <div className="daily-conversation-turn"><span className="journey-kicker">01 · Start the conversation</span>
 <Notes label="What would you ask?" value={question} onChange={setQuestion}/>
 <WritingFeedback day={day.number} kind="questions" field="question" values={{question}} disabled={saving}/>
 <details className="daily-grammar-details"><summary>Example opening</summary><p>{q.model}</p><p>{q.purpose}</p><ListenButton compact text={q.model}/></details></div>
 <div className="daily-conversation-turn"><span className="journey-kicker">02 · Listen and follow up</span>
 <div className="journey-example conversation-partner"><span className="journey-meta">Example conversation partner</span><p>{q.statement}</p><ListenButton compact text={q.statement}/></div>
 <Notes label="Ask a relevant follow-up question" value={followup} onChange={setFollowup}/>
 <WritingFeedback day={day.number} kind="questions" field="followup" values={{followup}} disabled={saving}/>
 <details className="daily-grammar-details"><summary>Example follow-up</summary><p>{q.followup}</p><ListenButton compact text={q.followup}/></details></div>
 <div className="daily-conversation-turn"><span className="journey-kicker">03 · Respond naturally</span>
 <div className="journey-example conversation-partner"><span className="journey-meta">Example reply (to the sample follow-up)</span><p>{q.reply}</p><ListenButton compact text={q.reply}/></div>
 <Notes label="Acknowledge the example reply and add a natural response of your own" value={response} onChange={setResponse}/>
 <WritingFeedback day={day.number} kind="questions" field="response" values={{response}} disabled={saving}/>
 </div>
 <p className="journey-meta">There is no single correct response. Try saying your answers aloud before saving.</p>
 <div className="journey-actions"><Submit saving={saving} disabled={!Object.values(values).every(valid)||!!entry?.done&&!writingChanged('questions',entry,values)} onClick={()=>save(writingSavePayload('questions',entry,values))}>{entry?.done?(writingChanged('questions',entry,values)?'Save changes':'Saved'):'Save question practice'}</Submit><button className="btn btn-outline btn-sm" onClick={()=>navigate('questions')}>Explore Question Academy</button></div>
 <details className="daily-grammar-details"><summary>Optional spoken rehearsal</summary><Launch onPractice={onPractice} label={'Question practice Day '+day.number} prompt={'Practise asking: '+q.model+' Then imagine someone says: '+q.statement+' Ask a relevant follow-up. Example reply: '+q.reply+' Acknowledge it and respond naturally.'}/></details>
 </section></>;
}
export function DailyTrainingTask({kind,...props}){
 if(kind==='vocabulary'||kind==='expressions')return <WordPractice {...props} kind={kind}/>;
 if(kind==='grammar')return <GrammarPractice {...props}/>;
 if(kind==='articulation')return <MouthPractice {...props}/>;
 if(kind==='listening')return <Comprehension {...props}/>;
 if(kind==='guided')return <Guided {...props}/>;
 if(kind==='questions')return props.day.training.telephone?.length?<DailyTelephonePractice {...props}/>:<Questions {...props}/>;
 return null;
}
export function DailyRecordingReport({record,day}){
 if(!record)return null;
 const a=record.analysis,m=record.metrics||{},audio=record.audioAnalysis||{};
 return <div className="training-review-report"><h3>Today’s communication evidence</h3>
 <div className="journey-summary">{[['Words',m.wordCount],['Words/min',m.wordsPerMinute],['Transcript fillers',m.fillerCount],['Estimated pauses',audio.estimatedPauseCount],['Approx. pause seconds',audio.estimatedPauseSeconds],['Relative level variation',audio.relativeLoudnessVariation]].map(([label,value])=><div key={label}><span className="journey-meta">{label}</span><strong>{Number.isFinite(value)?value:'—'}</strong></div>)}</div>
 {a?<><h3>Transcript coaching</h3><p>{a.summary}</p>{(a.improvements||[]).map((tip,i)=><p key={i}>• {tip}</p>)}{(a.corrections||[]).map((c,i)=><div key={i} className="journey-example"><p><strong>Original:</strong> {c.original}</p><p><strong>Try:</strong> {c.better}</p><p>{c.why}</p></div>)}{a.nextExercise&&<p><strong>Suggested exercise:</strong> {a.nextExercise}</p>}<p className="journey-meta">AI feedback is transcript-based and may reflect transcription errors; verify suggestions.</p></>:<p className="journey-meta">Transcript coaching is unavailable. Use the recording review to retry existing analysis.</p>}
 <div className="journey-example"><strong>Other daily evidence</strong><p>Grammar: {day.progress.grammar?.firstCorrect===true?'Correct on first attempt':day.progress.grammar?.done?'Corrected after practice':'Not completed'} · Comprehension: {day.progress.listening?.done?'Completed ('+day.progress.listening.mode+')':'Not completed'}</p><p>Question practice: {day.progress.questions?.done?'Learner responses saved':'Not completed'}. Guided speaking: {day.progress.guided?.done?day.progress.guided.evidence:'Not completed'}.</p></div>
 <p className="journey-meta">Pronunciation, pitch, visual presence and confidence are not inferred from a transcript. Review the audio and muted video yourself; audio level variation is an approximate uncalibrated measure.</p></div>;
}
