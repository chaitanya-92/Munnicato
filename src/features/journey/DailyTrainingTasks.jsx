import WritingFeedback from './WritingFeedback.jsx';
import {writingChanged,writingSavePayload} from '../../config/writingPractice.js';
import {DailyTelephonePractice} from '../telephone/TelephoneLesson.jsx';
import React,{useState} from 'react';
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
 return <><h3>{isWord?'Read, pronounce and recall today’s words':'Read and speak natural expressions'}</h3><p>Learn ten items from real-life situations. Listen to the word or phrase, read how it is used, then say a sentence about your own life.</p>
 <button className="btn btn-outline btn-sm" onClick={()=>setHidden(v=>!v)}>{hidden?'Reveal meanings':'Hide meanings for recall'}</button>
 <DailyLessonCards items={list||fallback} kind={kind} hidden={hidden}/>
 {isWord&&revision.length>0&&<><h3>Spaced review</h3>{revision.map(w=><div className="journey-example" key={w.id}><strong>{w.word}</strong><details><summary>Recall and check meaning</summary><p>{w.meaning}</p></details></div>)}</>}
 <Notes label={isWord?'Recall at least two meanings. Write an original sentence about your own life.':'Imagine a real conversation with a friend, relative, classmate or colleague. Say and write two original sentences using today’s expressions.'} value={reflection} onChange={setReflection}/>
 <div className="journey-actions"><Submit saving={saving} disabled={!valid(reflection)||!!entry?.done&&!writingChanged(kind,entry,{reflection})} onClick={()=>save(writingSavePayload(kind,entry,{reflection}))}>{entry?.done?(writingChanged(kind,entry,{reflection})?'Save changes':'Saved'):'Save practice'}</Submit><button className="btn btn-outline btn-sm" onClick={()=>navigate(isWord?'vocabulary':'conversation-toolkit')}>Explore library</button></div><WritingFeedback day={day.number} kind={kind} values={{reflection}} disabled={saving}/><p className="journey-meta">Written recall and spoken practice are learner-reported; not an automatic pronunciation or mastery assessment.</p></>;
}
function GrammarPractice({day,save,saving,navigate,records,onPractice}){
 const g=day.training.grammar,entry=day.progress.grammar;
 const [answer,setAnswer]=useState(entry?.answer??null),[sentence,setSentence]=useState(entry?.sentence||'');
 const previous=records.filter(r=>recordTime(r)<Date.parse(day.createdAt)&&r.analysis?.corrections?.length).sort((a,b)=>recordTime(b)-recordTime(a))[0];
 return <><h3>{g.title}</h3><div className="journey-example"><strong>When to use it</strong><p>{g.explanation}</p></div>
 {g.usage&&<div className="journey-example"><strong>Real-life usage · {g.usage.situation}</strong>{g.usage.examples.map(example=><p key={example}>{example}</p>)}<ListenButton text={g.usage.examples.join(" ")}/></div>}
 <h3>Daily common mistake</h3><Options options={g.options} value={answer} onChange={setAnswer} disabled={entry?.done||saving}/>
 {entry&&<div className="journey-evidence"><p>{entry.correct?'Correct.':'Review the rule and try again.'} {entry.explanation}</p>{entry.correct&&<ListenButton text={g.correct}/>}</div>}
 <p>{g.challenge} Speak your answer before writing one new sentence.</p><Notes label="Your new sentence" value={sentence} onChange={setSentence}/>
 {previous&&<><h3>My mistakes · previous transcript suggestions</h3><p className="journey-meta">Verify the transcription and the intended meaning first. These are AI suggestions, not confirmed errors.</p>{previous.analysis.corrections.slice(0,3).map((c,i)=><div key={i} className="journey-example"><p><strong>Original:</strong> {c.original}</p><p><strong>Try:</strong> {c.better}</p><p>{c.why}</p><ListenButton text={c.better}/></div>)}</>}
 <div className="journey-actions"><Submit saving={saving} disabled={answer===null||!valid(sentence)||!!entry?.done&&!writingChanged('grammar',entry,{sentence})} onClick={()=>save(writingSavePayload('grammar',entry,{answer,sentence}))}>{entry?.done?(writingChanged('grammar',entry,{sentence})?'Save changes':'Saved'):'Check and save grammar'}</Submit><button className="btn btn-outline btn-sm" onClick={()=>navigate('grammar-mistakes')}>Common mistakes library</button></div><WritingFeedback day={day.number} kind="grammar" values={{sentence}} disabled={saving}/></>;
}
function MouthPractice({day,save,saving,navigate}){
 const entry=day.progress.articulation,[reflection,setReflection]=useState(entry?.reflection||'');
 const sound=SOUND_LESSONS[(day.number-1)%SOUND_LESSONS.length],usage=SOUND_USAGE[sound.id];
 return <><h3>Speech-specific articulation and comfortable projection</h3><p>Relax your jaw, then practise the actual sounds. Use a mirror to compare tongue, lip and jaw positions.</p>
 <div className="journey-example daily-mouth-card"><strong>/{sound.ipa}/ · {sound.name}</strong><MouthGuide lesson={sound}/><p>Jaw: {sound.jaw} · Lips: {sound.lips}</p><p>Tongue: {sound.tongue}</p><p>{sound.air}</p><p>{sound.words.join(' · ')}</p><ListenButton text={sound.sentence}/><p>{sound.sentence}</p>{sound.pairs?.map(pair=><p key={pair.join('-')}>{pair.join(' / ')}</p>)}</div>
 <ol className="journey-steps"><li>Relax your jaw and lips, without force.</li><li>Say the target sound, words and contrasting minimal pairs slowly.</li><li>Read the sentence at a natural pace, emphasizing meaning.</li><li>Read today’s passage aloud as if addressing a listener a few metres away. Keep sentence endings audible without shouting.</li></ol>
 {usage&&<div className="journey-example"><strong>Real-life sentence · {usage.situation}</strong><p>{usage.sentence}</p><ListenButton text={usage.sentence}/><p>Repeat naturally, then use the same sound in a sentence of your own.</p></div>}<PracticeTimer seconds={day.minutes.articulation*60}/><div className="journey-actions"><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation')}>Sound illustrations</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('pronunciation-mirror')}>Mirror & mic</button><button className="btn btn-outline btn-sm" onClick={()=>navigate('vocal-delivery')}>Vocal delivery</button></div>
 <Notes label="Which sound or projection cue did you practise?" value={reflection} onChange={setReflection}/><Submit saving={saving} disabled={entry?.done||!valid(reflection)} onClick={()=>save({minutes:day.minutes.articulation,reflection})}>Save mouth practice</Submit><p className="journey-meta">Stop if you experience pain or strain. Comfortable projection is not an automatic confidence score.</p></>;
}
function Comprehension({day,save,saving}){
 const u=day.training.unit,entry=day.progress.listening,[answer,setAnswer]=useState(entry?.answer??null),[reading,setReading]=useState(entry?.mode==='reading');
 return <><h3>{u.title}</h3><p>Listen first without reading if you want to practise listening. Otherwise choose reading practice. Then answer, read aloud and prepare to explain the passage.</p><ListenButton text={u.passage}/><button className="btn btn-outline btn-sm" onClick={()=>setReading(true)}>Read passage</button>
 {(reading||entry?.done)&&<div className="journey-example"><p>{u.passage}</p></div>}
 <h3>{u.question}</h3><Options options={u.options} value={answer} onChange={setAnswer} disabled={entry?.done||saving}/>{entry&&<p className="journey-evidence">{entry.correct?'Correct.':'Try again.'} {entry.explanation}</p>}
 <Submit saving={saving} disabled={entry?.done||answer===null} onClick={()=>save({answer,mode:reading?'reading':'listening'})}>Check comprehension</Submit><p className="journey-meta">A reading alternative is recorded separately from listening.</p></>;
}
function Guided({day,records,recordsLoading,refreshRecords,onReview,onPractice,navigate,save,saving}){
 const u=day.training.unit,entry=day.progress.guided,skill=day.lessons.skill;
 const [visible,setVisible]=useState(true),[picked,setPicked]=useState(entry?.recordingId||''),[reflection,setReflection]=useState(entry?.reflection||'');
 const phonePrompt=day.training.telephoneRecordingPrompt;
 const required=phonePrompt?[...preparation,'questions']:preparation;
 const ready=required.every(k=>day.progress[k]?.done);
 const threshold=Math.max(...required.map(k=>Date.parse(day.progress[k]?.completedAt)));
 const candidates=records.filter(r=>ready&&r.transcript?.trim()&&Number(r.duration)>=55&&recordTime(r)>=threshold&&r.id!==day.progress.record?.recordingId&&(!phonePrompt||r.kind==='audio'||r.mime?.startsWith('audio/'))).sort((a,b)=>recordTime(b)-recordTime(a));
 const selected=candidates.find(r=>r.id===picked)||candidates[0];
 const prompt=phonePrompt||u.passage+' Explain this passage in your own words: main idea, reason, example, conclusion. '+(skill?.action||'Speak clearly with purposeful pauses.');
 return <><h3>{phonePrompt?'Rehearse a telephone exchange':'Read aloud, then explain independently'}</h3><p>{phonePrompt?'Use your own voice to practise both branches of a fictional phone conversation. Listen back for clarity and tone.':'Read the passage aloud with comfortable projection. Hide the passage and explain it in your own words. Practise today’s assigned delivery technique, then review a short excerpt.'}</p><button className="btn btn-outline btn-sm" onClick={()=>setVisible(v=>!v)}>{visible?'Hide passage':'Show passage'}</button>{visible&&<div className="journey-example"><p>{phonePrompt||u.passage}</p></div>}
 <div className="journey-example"><strong>Today’s technique · {skill?.title||'Clear delivery'}</strong><p>{skill?.action||'Speak clearly, pause between ideas and use comfortable posture.'}</p><p>{skill?.review}</p><p>Use video to observe gestures and facial expression; audio is suitable for voice practice.</p></div>
 {!ready&&<p className="journey-notice">Complete the preparation activities first.</p>}
 {!entry?.done&&<>{phonePrompt?<button className="btn btn-primary btn-sm" disabled={!ready} onClick={()=>onPractice({mode:'free',label:'Telephone rehearsal · Day '+day.number,prompt},'audio')}><Mic size={15}/> Record telephone rehearsal</button>:<Launch onPractice={onPractice} label={'Guided Day '+day.number} prompt={prompt} disabled={!ready}/>}<button className="btn btn-outline btn-sm" disabled={recordsLoading} onClick={refreshRecords}>Refresh recordings</button><FieldSelect label={phonePrompt?"Link telephone audio rehearsal":"Link guided recording (audio or video)"} value={selected?.id||''} options={candidates.map(r=>({value:r.id,label:(r.title||'Recording')+' · '+Math.round(r.duration)+'s · '+new Date(r.createdAt).toLocaleTimeString()}))} onChange={setPicked} disabled={!ready||recordsLoading}/>{selected&&<button className="btn btn-outline btn-sm" onClick={()=>onReview(selected)}>Review selected recording</button>}</>}
 <Notes label={phonePrompt?"What did you notice about clarity, listening cues and tone?":"What did you notice about clarity, projection or body language?"} value={reflection} onChange={setReflection}/><Submit saving={saving} disabled={entry?.done||!ready||!selected||!valid(reflection)} onClick={()=>save({recordingId:selected.id,reflection})}>Save guided speaking</Submit>{entry?.done&&<p className="journey-evidence">Guided practice saved.</p>}</>;
}
function Questions({day,save,saving,navigate,onPractice}){
 const q=day.training.question,entry=day.progress.questions;
 const [question,setQuestion]=useState(entry?.question||''),[followup,setFollowup]=useState(entry?.followup||''),[response,setResponse]=useState(entry?.response||'');
 const [reveal,setReveal]=useState(false);
 return <><h3>Learn ten ways to ask better questions</h3><p>Explore everyday, social, personal and professional situations. Read the sample exchange, say the question aloud and adapt it to someone you might actually meet.</p><DailyLessonCards items={day.training.lessonSet?.questionTypes||[]} kind="questions"/><h3>Apply what you learned</h3><div className="journey-example"><strong>Reference question</strong><p>{q.model}</p><p>{q.purpose}</p><ListenButton text={q.model}/></div>
 <p>Repeat the question aloud twice, with warmth and genuine curiosity. Then form a different question appropriate to the situation.</p><Notes label={q.role+' What would you ask?'} value={question} onChange={setQuestion}/>
 <div className="journey-example"><strong>Conversation partner</strong><ListenButton text={q.statement}/><p>{q.statement}</p></div><Notes label="Ask a relevant follow-up question" value={followup} onChange={setFollowup}/>{valid(followup)&&<div className="journey-example"><strong>Example reply from the partner</strong><p>{q.reply}</p><ListenButton text={q.reply}/><p className="journey-meta">This is a scripted reply, not generated from your question.</p></div>}<Notes label="Acknowledge the example reply and add a natural response of your own" value={response} onChange={setResponse}/>
 <button className="btn btn-outline btn-sm" disabled={!valid(followup)} onClick={()=>setReveal(v=>!v)}>{reveal?'Hide example':'Compare with an example'}</button>{reveal&&<p className="journey-evidence">{q.followup} · One possible question, not a unique correct answer.</p>}
 <Launch onPractice={onPractice} label={'Question practice Day '+day.number} prompt={'Practise asking: '+q.model+' Then imagine someone says: '+q.statement+' Ask a relevant follow-up. Example reply: '+q.reply+' Acknowledge it and respond naturally.'}/>
 <div className="journey-actions"><Submit saving={saving} disabled={![question,followup,response].every(valid)||!!entry?.done&&!writingChanged('questions',entry,{question,followup,response})} onClick={()=>save(writingSavePayload('questions',entry,{question,followup,response}))}>{entry?.done?(writingChanged('questions',entry,{question,followup,response})?'Save changes':'Saved'):'Save question practice'}</Submit><button className="btn btn-outline btn-sm" onClick={()=>navigate('questions')}>Explore Question Academy</button></div><WritingFeedback day={day.number} kind="questions" values={{question,followup,response}} disabled={saving}/><p className="journey-meta">Scripted practice and self-reflection; not a live AI conversation or automatic conversational score.</p></>;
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
 <div className="journey-example"><strong>Other daily evidence</strong><p>Grammar: {day.progress.grammar?.firstCorrect===true?'Correct on first attempt':day.progress.grammar?.done?'Corrected after practice':'Not completed'} · Comprehension: {day.progress.listening?.done?'Completed ('+day.progress.listening.mode+')':'Not completed'}</p><p>Question practice: {day.progress.questions?.done?'Learner responses saved':'Not completed'}. Guided speaking: {day.progress.guided?.done?'Recording and reflection saved':'Not completed'}.</p></div>
 <p className="journey-meta">Pronunciation, pitch, visual presence and confidence are not inferred from a transcript. Review the audio and muted video yourself; audio level variation is an approximate uncalibrated measure.</p></div>;
}
