import {completedRound} from '../../src/config/speakingRound.js';
import {nextDeck,reviewCard} from '../../src/config/dailyRecall.js';
import {rateDailyItem,privatePractice,validDailyMedia} from '../../src/config/flexiblePractice.js';
import {taskResolved,taskResolutionTime,canOpenNewDay,activityCounts,setTaskSkipped,closeTrainingDay} from '../../src/config/journeyFlow.js';
import {normalizeStyle} from '../../src/config/speakingStyle.js';
import {validArticulationRecording} from '../../src/config/articulationPractice.js';
import {dailyGrammarQuiz,gradeDailyGrammarQuiz} from '../../src/config/dailyGrammarQuiz.js';
import {writingValues,writingRevision,reviseWriting,WRITING_FIELDS,writingAnalysisValues} from '../../src/config/writingPractice.js';
import {analyzeWriting} from '../writing-analysis.js';
import {aiConfigured} from '../ai-provider.js';
import {TELEPHONE_LESSONS,telephoneLesson,validTelephoneCompletion} from '../../src/config/telephoneConversations.js';
import {TRAINING_VERSION,publicTraining,trainingUnit,grammarLesson,grammarOptions} from '../../src/config/dailyTraining.js';
import {database} from '../firestore.js';
import {compiledDailyWords} from '../daily-lesson-vocabulary.js';
import {LEARNING_CATALOG,findContent} from '../learning-catalog.js';
import {COMMUNICATION_DRILLS,LISTENING_LESSONS} from '../../src/data/communicationCurriculum.js';
import {buildTrainingDay,tasksForDay,preparationComplete,normalizeProfile,placementItems,placementResult,readyToAdvance,isVideoWithTranscript,FOCUS,publicQuestion,TASKS} from '../../src/config/learningJourney.js';

const bad=(message,status=400)=>Object.assign(new Error(message),{status});
const note=value=>typeof value==='string'?value.trim().slice(0,600):'';
const validNote=value=>note(value).length>=3;
const idPattern=/^[A-Za-z0-9_-]{1,128}$/;
const sameZone=value=>{try{if(typeof value!=='string'||value.length>80)return 'UTC';return new Intl.DateTimeFormat('en',{timeZone:value}).resolvedOptions().timeZone;}catch{return 'UTC';}};
function localDate(zone,now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=type=>parts.find(x=>x.type===type).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
const refs=req=>{
 const user=database().collection('users').doc(req.session.user.id);
 return {user,profile:user.collection('preferences').doc('learningJourney'),days:user.collection('journeyDays'),practice:user.collection('communicationPractice')};
};
const dayRef=(r,n)=>r.days.doc(String(n));
const snapshotValue=s=>s.exists?s.data():null;
const wrap=fn=>async(req,res,next)=>{try{await fn(req,res);}catch(error){if(error.status===400||error.status===409||error.status===404)return res.status(error.status).json({error:error.message});next(error);}};
function requireWrite(origin){return (req,res,next)=>req.get('Origin')===origin&&req.get('X-Munnicato-Journey')==='1'?next():res.status(403).json({error:'Invalid learning journey request origin.'});}
function profileOutput(profile){return profile?{level:profile.level,communication:profile.communication,goal:profile.goal,goals:profile.goals||[profile.goal],minutes:profile.minutes,focus:profile.focus,focuses:profile.focuses||[profile.focus],timezone:profile.timezone,currentDay:profile.currentDay,placement:profile.placement||null,style:profile.style||null}:null;}
function publicDay(day){
 if(!day)return null;
 const a=day.assignments,grammar=findContent('grammar',a.grammar),listening=findContent('listening',a.listening);
 return {...day,...(day.curriculumVersion===TRAINING_VERSION?{training:publicTraining(day,compiledDailyWords())}:{}),lessons:{
  word:findContent('word',a.word),revisionWord:a.revisionWord?findContent('word',a.revisionWord):null,
  revisionWords:(a.revisionWords||(a.revisionWord?[a.revisionWord]:[])).map(id=>findContent('word',id)).filter(Boolean),
  grammar:grammar?{id:grammar.id,category:grammar.category,options:grammar.correctIndex===0?[grammar.correct,grammar.incorrect]:[grammar.incorrect,grammar.correct]}:null,
  phrase:findContent('expression',a.phrase),
  listening:listening?{...publicQuestion(listening)}:null,
  skill:findContent('communication',a.skill),
 }};
}
function canAdvance(profile,day){return Boolean(profile&&canOpenNewDay(day,profile.timezone));}
function response(profile,day){return {profile:profileOutput(profile),day:publicDay(day),canAdvance:canAdvance(profile,day),date:profile?localDate(profile.timezone):null};}
function newDay(profile,number,previous=null,now=new Date(),history=[]){
 const day={...buildTrainingDay(profile,number,LEARNING_CATALOG,previous,history),createdAt:now.toISOString(),openedDay:localDate(profile.timezone,now)};
 if(previous?.curriculumVersion===TRAINING_VERSION){
  const needsReview=['vocabulary','expressions'].some(k=>Object.values(previous.progress?.[k]?.itemRatings||{}).includes('again'));
  const lessons=needsReview?publicTraining(previous,compiledDailyWords()).lessonSet:null;
  day.reviewDeck=nextDeck(previous,lessons);
  const last=previous.speakingRounds?.at(-1);
  if(last)day.previousRound={focus:last.focus,outcome:last.outcome};
 }
 return day;
}
function grade(item,answer,old,extra={}){
 if(!item||!Number.isInteger(answer)||answer<0||answer>=item.options.length)throw bad('Choose a valid answer.');
 const correct=answer===item.correct;
 return {done:correct,answer,correct,firstCorrect:old?.firstCorrect??correct,attempts:Math.min(100,(old?.attempts||0)+1),explanation:item.explanation,correctAnswer:correct?item.options[item.correct]:null,...extra};
}
async function readRecord(tx,r,id){
 if(typeof id!=='string'||!idPattern.test(id))throw bad('Choose a saved recording.');
 const snap=await tx.get(r.user.collection('recordings').doc(id));
 const record=snapshotValue(snap);
 if(!record||record.id!==id)throw bad('Recording not found in your account.',404);
 return record;
}
function validRecording(record,day,min=295){
 return isVideoWithTranscript({...record,duration: min===295?record.duration: Number(record.duration)>=min?295:0})&&Number.isFinite(Date.parse(record.createdAt))&&Date.parse(record.createdAt)>=Date.parse(day.createdAt);
}
export function registerJourneyRoutes(app,guard,origin){
 const write=requireWrite(origin);
 app.get('/api/journey/style',guard,wrap(async(req,res)=>{res.set('Cache-Control','private, no-store');const r=refs(req),s=snapshotValue(await r.user.collection('preferences').doc('speakingStyle').get());res.json({configured:Boolean(s),style:normalizeStyle(s?.style)});}));
 app.put('/api/journey/style',guard,write,wrap(async(req,res)=>{const raw=req.body?.style,style=raw===null?null:normalizeStyle(raw);if(raw!==null&&!style)throw bad('Choose a valid speaking style plan.');const r=refs(req),ref=r.user.collection('preferences').doc('speakingStyle');await database().runTransaction(async tx=>{const profile=snapshotValue(await tx.get(r.profile));tx.set(ref,{style,updatedAt:new Date().toISOString()});if(profile)tx.update(r.profile,{style});});res.json({configured:true,style});}));
 app.get('/api/journey/placement',guard,wrap(async(req,res)=>res.json({questions:placementItems()})));
 app.get('/api/journey',guard,wrap(async(req,res)=>{
  const r=refs(req),p=snapshotValue(await r.profile.get());
  const day=p?snapshotValue(await dayRef(r,p.currentDay).get()):null;
  if(p&&!day)throw bad('Your journey assignment is missing. Contact support.',409);
  res.json(response(p,day));
 }));
 app.post('/api/journey/profile',guard,write,wrap(async(req,res)=>{
  const raw=req.body||{},result=raw.placementAnswers===undefined?null:placementResult(raw.placementAnswers);
  if(raw.placementAnswers!==undefined&&!result)throw bad('Answer all placement questions.');
  const profile=normalizeProfile({...raw,level:result?.level||raw.level});
  if(!profile)throw bad('Choose a valid English level, communication goal and daily commitment.');
  const r=refs(req);
  const data=await database().runTransaction(async tx=>{
   const existing=snapshotValue(await tx.get(r.profile)),n=existing?.currentDay||1;
   const oldDay=existing?snapshotValue(await tx.get(dayRef(r,n))):null;
   if(existing&&!oldDay)throw bad('Your current assignment is missing.',409);
   const styleDoc=snapshotValue(await tx.get(r.user.collection('preferences').doc('speakingStyle')));
   const next={...profile,style:normalizeStyle(styleDoc?.style),timezone:existing?.timezone||sameZone(raw.timezone),currentDay:n,placement:result||existing?.placement||null,updatedAt:new Date().toISOString()};
   const day=oldDay||newDay(next,1);
   tx.set(r.profile,next);
   if(!oldDay)tx.create(dayRef(r,1),day);
   return response(next,day);
  });
  res.json(data);
 }));
 app.post('/api/journey/upgrade',guard,write,wrap(async(req,res)=>{
  const r=refs(req);
  const value=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||req.body?.day!==profile.currentDay)throw bad('Refresh your current journey.',409);
   const ref=dayRef(r,profile.currentDay),old=snapshotValue(await tx.get(ref));
   if(!old||Object.keys(old.progress||{}).length)throw bad('Finish your existing day before switching to the new routine.',409);
   if(old.curriculumVersion===TRAINING_VERSION)return response(profile,old);
   const previous=profile.currentDay>1?snapshotValue(await tx.get(dayRef(r,profile.currentDay-1))):null;
   const day=newDay(profile,profile.currentDay,previous);
   tx.set(ref,day);return response(profile,day);
  });res.json(value);
 }));
 // Optional speaking and recall practice is independent of the nine assigned activities.
 app.post('/api/journey/practice',guard,write,wrap(async(req,res)=>{
  const input=req.body||{},number=input.day;
  if(!Number.isSafeInteger(number)||number<1)throw bad('Invalid day.');
  const r=refs(req);
  const result=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||profile.currentDay!==number)throw bad('Your current day changed. Refresh the journey.',409);
   const ref=dayRef(r,number),day=snapshotValue(await tx.get(ref));
   if(day?.curriculumVersion!==TRAINING_VERSION)throw bad('No current training assignment.',409);
   if(input.type==='round'){
    const round=completedRound(day,input,new Date().toISOString());
    if(!round)throw bad('Complete all three turns and choose how the retry felt.');
    const rounds=day.speakingRounds||[];
    if(rounds.some(x=>x.id===round.id))return response(profile,day);
    if(rounds.length>=32)throw bad('You have saved 32 conversations today. A fresh set opens tomorrow.');
    day.speakingRounds=[...rounds,round];
   }else if(input.type==='recall'){
    const deck=reviewCard(day,input.id,input.rating);
    if(!deck)throw bad('This card is no longer due. Refresh your practice.',409);
    day.reviewDeck=deck;
   }else throw bad('Invalid practice type.');
   tx.set(ref,day);
   return response(profile,day);
  });
  res.json(result);
 }));
 app.patch('/api/journey/task-status',guard,write,wrap(async(req,res)=>{
  const {day:number,kind,skip}=req.body||{};
  if(!Number.isSafeInteger(number)||number<1||typeof skip!=='boolean'||typeof kind!=='string')throw bad('Invalid activity status.');
  const r=refs(req);
  const value=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||profile.currentDay!==number)throw bad('Your current day changed. Refresh the journey.',409);
   const ref=dayRef(r,number),day=snapshotValue(await tx.get(ref));
   if(!day||!tasksForDay(day).includes(kind))throw bad('Invalid activity.');
   const old=day.progress?.[kind];
   if(old?.done)return response(profile,day);
   const entry=setTaskSkipped(old,skip,new Date().toISOString());
   day.progress={...day.progress};
   if(entry)day.progress[kind]=entry;else delete day.progress[kind];
   tx.set(ref,day);return response(profile,day);
  });res.json(value);
 }));
 app.patch('/api/journey/task',guard,write,wrap(async(req,res)=>{
  const input=req.body||{},kind=input.kind;
  if(typeof kind!=='string'||!Number.isSafeInteger(input.day)||input.day<1)throw bad('Invalid practice task.');
  const r=refs(req);
  const data=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||profile.currentDay!==input.day)throw bad('Your current day changed. Refresh the journey.',409);
   const ref=dayRef(r,input.day),day=snapshotValue(await tx.get(ref));
   if(!day)throw bad('Assignment not found.',404);
   if(!tasksForDay(day).includes(kind))throw bad('Invalid activity for this curriculum.');
   const modern=day.curriculumVersion===TRAINING_VERSION;
   const p=day.progress||{},old=p[kind];
   if(old?.skipped&&!old.done)throw bad('Resume this skipped activity before submitting evidence.',409);
   // A single rating is persisted transactionally against the assigned lesson.
   if(modern&&['vocabulary','expressions','questions'].includes(kind)&&Object.hasOwn(input,'rating')){
    const training=publicTraining(day,compiledDailyWords());
    const items=kind==='vocabulary'?training.lessonSet.words:kind==='expressions'?training.lessonSet.expressions:training.telephone?.length?training.telephone:training.lessonSet.questionTypes;
    const now=new Date().toISOString(),entry=rateDailyItem(items,kind,old,input,now);
    if(!entry)throw bad('Choose a valid assigned lesson and recall rating.');
    day.progress={...p,[kind]:entry};
    if(readyToAdvance(day))day.completedAt=day.completedAt||now;else if(day.completedAt)delete day.completedAt;
    tx.set(ref,day);return response(profile,day);
   }
   if(modern&&input.practiceMode!==undefined){
    if(old?.done&&old.recordingId)return response(profile,day);
    const now=new Date().toISOString(),entry=privatePractice(kind,input,now);
    if(!entry)throw bad('Choose an appropriate practice mode and provide the required response.');
    if(kind==='review'){if(!FOCUS.includes(input.focus))throw bad('Choose a practice focus.');day.nextFocus=input.focus;}
    day.progress={...p,[kind]:{...old,...entry}};
    if(readyToAdvance(day)&&!day.completedAt)day.completedAt=now;
    tx.set(ref,day);return response(profile,day);
   }
   if(modern&&kind==='grammar'&&input.quizAnswers!==undefined){
    if(old?.quiz)return response(profile,day);
    const rule=grammarLesson(day.assignments.spokenGrammar),now=new Date().toISOString();
    const entry=gradeDailyGrammarQuiz(dailyGrammarQuiz(rule,day.number),input.quizAnswers,old,now);
    if(!entry)throw bad('Answer every assigned grammar question.');
    day.progress={...p,grammar:entry};
    if(readyToAdvance(day)&&!day.completedAt)day.completedAt=now;
    tx.set(ref,day);return response(profile,day);
   }
   if(modern&&kind==='articulation'&&input.recordingId){
    if(old?.recordingId===input.recordingId)return response(profile,day);
    const record=await readRecord(tx,r,input.recordingId);
    if(!validArticulationRecording(record,day))throw bad('Submit a fresh recording of this articulation exercise with a transcript.');
    const now=new Date().toISOString();
    day.progress={...p,articulation:{...old,done:true,minutes:day.minutes.articulation,recordingId:record.id,recordedAt:record.createdAt,duration:Number(record.duration),reflection:typeof input.reflection==='string'?input.reflection.trim().slice(0,600):old?.reflection||'',completedAt:old?.completedAt||now,evidence:'saved articulation audio and transcript'}};
    if(readyToAdvance(day)&&!day.completedAt)day.completedAt=now;
    tx.set(ref,day);return response(profile,day);
   }
   if(old?.done&&!(modern&&['guided','record'].includes(kind)&&old.practiceMode&&input.recordingId)){
    if(input.editWriting!==true)return response(profile,day);
    if(!modern||!Object.hasOwn(WRITING_FIELDS,kind)||!writingValues(kind,input))throw bad('Complete all written responses before saving changes.');
    if(input.expectedRevision!==writingRevision(old))throw bad('This response changed in another session. Refresh before editing.',409);
    const revised=reviseWriting(kind,old,input,new Date().toISOString());
    if(!revised)throw bad('Invalid written revision.');
    if(revised!==old){day.progress={...p,[kind]:revised};tx.set(ref,day);}
    return response(profile,day);
   }
   let entry;
   if(kind==='record'||kind==='retry'){
    const record=await readRecord(tx,r,input.recordingId);
    const min=kind==='retry'&&day.number>1?55:295;
    if(modern&&kind==='record'&&record.id===p.guided?.recordingId)throw bad('Choose a separate recording for this challenge.');
    if(!(modern&&kind==='record'?validDailyMedia(record,day,min):validRecording(record,day,min)))throw bad('Choose a qualifying recording saved after this assignment began, with a transcript and the required duration.');
    if(kind==='retry'&&(!TASKS.filter(k=>k!=='retry').every(k=>p[k]?.done)||p.record.recordingId===record.id||Date.parse(record.createdAt)<Math.max(...TASKS.filter(k=>k!=='retry').map(k=>Date.parse(p[k].completedAt)))||Date.parse(record.createdAt)<=Date.parse(p.record.recordedAt)||!validNote(input.reflection)))throw bad('Complete the other activities, record a fresh corrective take and describe what changed.');
    entry={done:true,recordingId:record.id,recordedAt:record.createdAt,duration:Number(record.duration),evidence:record.kind==='audio'?'saved audio with transcript':'saved video with transcript',...(kind==='retry'?{reflection:note(input.reflection)}:{})};
   }else if(kind==='review'){
    const prior=modern?null:day.reviewRecordingId;
    // Prefer the previous day's recording. If it was deleted, permit review of today's own recording.
    const expected=prior||p.record?.recordingId;
    let reviewId=expected;
    if(prior&&idPattern.test(prior)){
     const prev=await tx.get(r.user.collection('recordings').doc(prior));
     if(!prev.exists)reviewId=p.record?.recordingId;
    }
    if(!reviewId||input.recordingId!==reviewId)throw bad('Select the assigned review recording first.');
    const record=await readRecord(tx,r,reviewId);
    if(!isVideoWithTranscript(record))throw bad('Review requires a saved video and transcript.');
    if(!['vocal','visual','verbal','priority'].every(key=>validNote(input[key]))||!FOCUS.includes(input.focus))throw bad('Write observations for all three review modes and one priority correction.');
    entry={done:true,recordingId:reviewId,vocal:note(input.vocal),visual:note(input.visual),verbal:note(input.verbal),priority:note(input.priority),...(day.style?{styleReview:note(input.styleReview)}:{}),evidence:'learner self-review'};
    day.nextFocus=input.focus;
   }else if(kind==='articulation'){
    const minutes=modern?day.minutes.articulation:5;
    if(input.minutes!==minutes||!validNote(input.reflection))throw bad('Complete the assigned articulation practice and describe what you practiced.');
    entry={done:true,minutes,reflection:note(input.reflection),evidence:'learner self-report'};
   }else if(modern&&['vocabulary','expressions','questions'].includes(kind)){
    const required=kind==='questions'?['question','followup','response']:['reflection'];
    if(!required.every(key=>validNote(input[key])))throw bad('Complete every required practice response.');
    if(kind==='questions'&&day.assignments.telephoneIds?.length){
     if(!validTelephoneCompletion(day,input))throw bad('Review all ten assigned telephone exchanges and complete the situational responses.');
     entry={done:true,telephoneIds:input.telephoneIds,...Object.fromEntries(required.map(key=>[key,note(input[key])])),evidence:'telephone exchanges and learner responses; not automatically scored'};
    }else entry={done:true,...Object.fromEntries(required.map(key=>[key,note(input[key])])),evidence:'learner practice response; not automatically scored'};
   }else if(modern&&kind==='grammar'){
    const g=grammarLesson(day.assignments.spokenGrammar),options=grammarOptions(g,day.number);
    if(!validNote(input.sentence))throw bad('Write a new sentence applying the grammar rule.');
    entry=grade({options,correct:options.indexOf(g.correct),explanation:g.explanation},input.answer,old,{sentence:note(input.sentence),evidence:'graded common mistake; learner sentence'});
   }else if(modern&&kind==='guided'){
    const record=await readRecord(tx,r,input.recordingId);
    if(record.id===p.record?.recordingId)throw bad('Choose a separate recording for guided practice.');
    if(!validDailyMedia(record,day,55)||!validNote(input.reflection))throw bad('Save a fresh audio or video of at least one minute with a transcript, then reflect on delivery.');
    if(day.assignments.telephoneAudio&&record.kind!=='audio')throw bad('Use audio for the telephone rehearsal.');
    entry={done:true,recordingId:record.id,recordedAt:record.createdAt,duration:Number(record.duration),reflection:note(input.reflection),evidence:day.assignments.telephoneAudio?'saved telephone audio rehearsal and learner reflection':'saved guided recording and learner reflection'};
   }else if(kind==='language'){
    const g=findContent('grammar',day.assignments.grammar);
    if(!g||!validNote(input.sentence)||!validNote(input.recall))throw bad('Write your recalled meaning and a sentence using the assigned expression.');
    entry=grade({options:g.correctIndex===0?[g.correct,g.incorrect]:[g.incorrect,g.correct],correct:g.correctIndex,explanation:g.explanation},input.answer,old,{sentence:note(input.sentence),recall:note(input.recall),evidence:'graded grammar; self-reported recall and usage'});
   }else if(kind==='listening'){
    const u=modern?trainingUnit(day.assignments.unit):null;
    const l=u?{...u,explanation:'Read the passage again and compare the central idea with your answer.'}:findContent('listening',day.assignments.listening);
    const mode=input.mode==='reading'||old?.mode==='reading'?'reading':'listening';
    entry=grade(l,input.answer,old,{mode,evidence:mode==='reading'?'graded reading alternative':'graded comprehension response; reference browser voice'});
   }else if(kind==='skill'){
    if(!validNote(input.reflection))throw bad('Describe what you practiced and what changed.');
    entry={done:true,reflection:note(input.reflection),lessonId:day.assignments.skill,evidence:'learner self-reflection'};
   }
   entry.completedAt=new Date().toISOString();if(modern&&['vocabulary','expressions','questions'].includes(kind)&&old?.itemRatings)entry={...entry,itemRatings:old.itemRatings,reviewedCount:old.reviewedCount,assignedCount:old.assignedCount,writtenSubmission:true};day.progress={...p,[kind]:entry};
   if(readyToAdvance(day)&&!day.completedAt)day.completedAt=entry.completedAt;
   tx.set(ref,day);return response(profile,day);
  });
  res.json(data);
 }));
 app.post('/api/journey/finish',guard,write,wrap(async(req,res)=>{
  const number=req.body?.day;if(!Number.isSafeInteger(number)||number<1)throw bad('Invalid day.');
  const r=refs(req);
  const result=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||profile.currentDay!==number)throw bad('Your current day changed. Refresh the journey.',409);
   const ref=dayRef(r,number),day=snapshotValue(await tx.get(ref));
   if(!day)throw bad('Assignment not found.',404);
   const counts=activityCounts(day,tasksForDay(day));
   day.submittedAt=new Date().toISOString();day.submittedCounts=counts;
   tx.set(ref,day);return response(profile,day);
  });res.json(result);
 }));
 app.post('/api/journey/writing-analysis',guard,write,wrap(async(req,res)=>{
  const {day:number,kind,fields,consent,field}=req.body||{};
  if(consent!==true||!Number.isSafeInteger(number)||number<1||!Object.hasOwn(WRITING_FIELDS,kind))throw bad('Choose a language exercise and explicitly request analysis.');
  const values=writingAnalysisValues(kind,fields,field);if(!values)throw bad('Write a complete response before analysing.');
  if(!aiConfigured())return res.status(503).json({error:'Writing analysis is not configured.'});
  const r=refs(req);
  const context=await database().runTransaction(async tx=>{
   const profile=snapshotValue(await tx.get(r.profile));
   if(!profile||profile.currentDay!==number)throw bad('Your current day changed. Refresh the journey.',409);
   const day=snapshotValue(await tx.get(dayRef(r,number)));
   if(!day||day.curriculumVersion!==TRAINING_VERSION||!tasksForDay(day).includes(kind))throw bad('This exercise is unavailable.',404);
   const training=publicTraining(day,compiledDailyWords());
   const quota=r.user.collection('preferences').doc('writingAnalysisQuota'),old=snapshotValue(await tx.get(quota)),date=new Date().toISOString().slice(0,10),count=old?.date===date?old.count||0:0;
   if(count>=30)return null;
   tx.set(quota,{date,count:count+1});
   return {kind,level:profile.level,...(day.style?{styleGoal:{trait:day.style.trait,cue:day.style.cue}}:{}),assignedTerms:kind==='vocabulary'?training.lessonSet.words.map(w=>w.word):kind==='expressions'?training.lessonSet.expressions.map(w=>w.text):[],...(kind==='grammar'?{rule:training.grammar.explanation}:{}),...(kind==='questions'?{scenario:training.telephone?.length?{context:training.telephone.at(-1).context,opening:training.telephone.at(-1).say,partnerReplies:training.telephone.at(-1).replies,turn:field||'all',turnRoles:{question:'Opening line',response:'Respond to first partner reply',followup:'Respond to second partner reply'}}:{role:training.question?.role,partnerStatement:training.question?.statement,exampleReply:training.question?.reply,turn:field||'all',turnRoles:{question:'Ask an appropriate opening question',followup:'Ask a relevant follow-up to partnerStatement',response:'Acknowledge and respond to exampleReply'}}}: {})};
  });
  if(!context)return res.status(429).json({error:'Daily writing analysis limit reached (30 requests). Saving is still available.'});
  try{res.json(await analyzeWriting(values,context));}catch{return res.status(503).json({error:'Writing analysis is temporarily unavailable. Please try again.'});}
 }));
 app.get('/api/journey/history',guard,wrap(async(req,res)=>{
  const r=refs(req),snap=await r.days.orderBy('number','desc').limit(84).get();
  res.json({days:snap.docs.map(d=>{const x=d.data();return {number:x.number,theme:x.theme,speakingRounds:x.speakingRounds||[],reviewedCards:x.reviewDeck?.filter(c=>c.reviewedOn===x.number).length||0,level:x.level,openedDay:x.openedDay,completedAt:x.completedAt||null,closedAt:x.closedAt||null,outcome:x.dayOutcome||null,counts:activityCounts(x,tasksForDay(x)),recordingId:x.progress?.record?.recordingId||null,retryId:x.progress?.retry?.recordingId||null,grammarFirstCorrect:x.progress?.grammar?.firstCorrect??x.progress?.language?.firstCorrect??null,listeningFirstCorrect:x.progress?.listening?.firstCorrect??null,listeningMode:x.progress?.listening?.mode||null,telephoneExchanges:x.progress?.questions?.telephoneIds?.length||0,priority:x.progress?.review?.priority||x.progress?.review?.reflection||null,style:x.style?{name:x.style.name,speakerId:x.style.speakerId,trait:x.style.trait}:null,styleReview:x.progress?.review?.styleReview||null,reflection:x.progress?.retry?.reflection||null};})});
 }));
 app.post('/api/journey/advance',guard,write,wrap(async(req,res)=>{
  const r=refs(req);
  const data=await database().runTransaction(async tx=>{
   const p=snapshotValue(await tx.get(r.profile));
   if(!p||!Number.isSafeInteger(req.body?.day)||req.body.day<1)throw bad('Refresh your current journey.',409);
   // Two tabs can request the same rollover; return the already-created current plan.
   if(req.body.day===p.currentDay-1){const current=snapshotValue(await tx.get(dayRef(r,p.currentDay)));if(current)return response(p,current);}
   if(req.body.day!==p.currentDay)throw bad('Refresh your current journey.',409);
   const old=snapshotValue(await tx.get(dayRef(r,p.currentDay)));
   if(!old||!canAdvance(p,old))throw bad('A new training plan is available on the next calendar day in your saved time zone.',409);
   if(p.currentDay>=10000)throw bad('Journey limit reached. Contact support.',409);
   const profile={...p,currentDay:p.currentDay+1,updatedAt:new Date().toISOString()};
   const dueNumbers=[3,7,14,30].map(offset=>profile.currentDay-offset).filter(n=>n>=1);
   const history=await Promise.all(dueNumbers.map(n=>tx.get(dayRef(r,n))));
   const day=newDay(profile,profile.currentDay,old,new Date(),history.map(snapshotValue).filter(Boolean));
   tx.set(dayRef(r,p.currentDay),closeTrainingDay(old,tasksForDay(old),day.createdAt));
   tx.create(dayRef(r,profile.currentDay),day);tx.set(r.profile,profile);
   return response(profile,day);
  });
  res.json(data);
 }));
 app.get('/api/journey/academy/:kind',guard,wrap(async(req,res)=>{
  const kind=req.params.kind;
  if(!['body','presentation','listening','conversation','delivery','telephone'].includes(kind))throw bad('Unknown academy.',404);
  const r=refs(req),p=snapshotValue(await r.profile.get()),date=localDate(p?.timezone||'UTC');
  const list=kind==='telephone'?TELEPHONE_LESSONS:kind==='listening'?LISTENING_LESSONS.map(publicQuestion):COMMUNICATION_DRILLS.filter(x=>x.kind===kind);
  const snap=await r.practice.where('date','==',date).limit(100).get();
  const ids=new Set(list.map(x=>x.id));
  res.json({items:list,profile:profileOutput(p),progress:Object.fromEntries(snap.docs.map(d=>d.data()).filter(x=>ids.has(x.lessonId)).map(x=>[x.lessonId,x]))});
 }));
 app.post('/api/journey/academy/:kind',guard,write,wrap(async(req,res)=>{
  const kind=req.params.kind,input=req.body||{},r=refs(req);
  const item=kind==='telephone'?telephoneLesson(input.id):kind==='listening'?LISTENING_LESSONS.find(x=>x.id===input.id):COMMUNICATION_DRILLS.find(x=>x.kind===kind&&x.id===input.id);
  if(!item)throw bad('Unknown practice lesson.',404);
  const p=snapshotValue(await r.profile.get()),date=localDate(p?.timezone||'UTC'),ref=r.practice.doc(date+'-'+item.id);
  const result=await database().runTransaction(async tx=>{
   const old=snapshotValue(await tx.get(ref));
   if(old?.done)return old;
   let entry;
   if(kind==='listening'){const mode=input.mode==='reading'||old?.mode==='reading'?'reading':'listening';entry=grade(item,input.answer,old,{mode,evidence:mode==='reading'?'graded reading alternative':'graded comprehension; browser reference speech'});}
   else{if(!validNote(input.reflection))throw bad('Complete the practice and write a reflection.');entry={done:true,reflection:note(input.reflection),evidence:'learner self-report'};}
   const value={...entry,lessonId:item.id,date,updatedAt:new Date().toISOString()};
   tx.set(ref,value);return value;
  });
  res.json({result});
 }));
}
