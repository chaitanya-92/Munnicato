import {ADVANCED_DRILLS} from './advancedDrills.js';
// Fail closed: never forward an offline request to a network or cloud AI endpoint.
import { readState, writeState } from './storage.js';
import { normalizeGoals } from '../../../src/config/dailyPractice.js';
import { gradeGrammar } from '../../../src/config/grammar.js';
import { DEFAULT_LEARNING_SETTINGS, validateLearningSettings } from '../../../src/config/learningNudges.js';
import { COMMUNICATION_DRILLS, LISTENING_LESSONS } from '../../../src/data/communicationCurriculum.js';
import { publicQuestion } from '../../../src/config/learningJourney.js';
import { normalizeStyle } from '../../../src/config/speakingStyle.js';
import { questionApi, dailyLearningApi } from './questions.js';
import { telephoneLesson } from '../../../src/config/telephoneConversations.js';
import { emptyProgress, applyProgress } from './progress.js';
const queues=new Map();
function serialize(key,fn){
 const task=(queues.get(key)||Promise.resolve()).catch(()=>{}).then(fn);
 queues.set(key,task);
 const clear=()=>{if(queues.get(key)===task)queues.delete(key);};
 task.then(clear,clear);return task;
}
export async function request(path,options={}){
 const method=String(options.method||'GET').toUpperCase();
 if(options.signal?.aborted)throw new DOMException('Aborted','AbortError');
 const body=options.body?JSON.parse(options.body):{};
 if(path.startsWith('/api/question-academy')) return serialize('questions',()=>questionApi(path,method,body));
 if(path.startsWith('/api/daily-learning/')) return serialize('daily-learning',()=>dailyLearningApi(path,method,body));
 if(path==='/api/journey/style'){
   if(method==='GET'){const value=await readState('style');return {configured:value!==undefined,style:value||null};}
   if(method==='PUT'){const style=body.style===null?null:normalizeStyle(body.style);if(body.style!==null&&!style)throw Error('Choose a valid speaking style.');await writeState('style',style);return {configured:true,style};}
 }
 if(path==='/api/journey/history'&&method==='GET')return {days:(await readState('journey'))?.history||[]};
 const academy=/^\/api\/journey\/academy\/(body|presentation|listening|conversation|delivery)$/.exec(path);
 if(academy){
   const kind=academy[1],key='academy:'+kind+':'+new Date().toLocaleDateString('en-CA');
   return serialize(key,async()=>{
     const items=kind==='listening'?LISTENING_LESSONS:[...COMMUNICATION_DRILLS,...ADVANCED_DRILLS].filter(x=>x.kind===kind);
     const progress=(await readState(key))||{};
     if(method==='GET')return {items:kind==='listening'?items.map(publicQuestion):items,profile:(await readState('journey'))?.profile||null,progress};
     const item=items.find(x=>x.id===body.id);
     if(method!=='POST'||!item)throw Error('Unknown practice lesson.');
     if(progress[item.id]?.done)return {result:progress[item.id]};
     let result;
     if(kind==='listening'){
       if(!Number.isInteger(body.answer)||body.answer<0||body.answer>=item.options.length)throw Error('Choose an answer.');
       const correct=body.answer===item.correct;
       result={answer:body.answer,correct,firstCorrect:progress[item.id]?.firstCorrect??correct,done:correct,explanation:item.explanation,mode:body.mode==='reading'?'reading':'listening'};
     }else{
       const reflection=String(body.reflection||'').trim();
       if(reflection.length<3)throw Error('Write a practice reflection.');
       result={done:true,reflection:reflection.slice(0,600),evidence:'self-reported practice'};
     }
     result={...result,lessonId:item.id,updatedAt:new Date().toISOString()};
     await writeState(key,{...progress,[item.id]:result});return {result};
   });
 }
 const daily=/^\/api\/daily-practice\/(\d{4}-\d{2}-\d{2})(\/goals)?$/.exec(path);
 if(daily){
   const key='daily:'+daily[1];
   return serialize('daily',async()=>{
     const progress=(await readState(key))||emptyProgress();
     let goals=normalizeGoals(await readState('goals'));
     if(method==='GET'&&!daily[2])return {goals,progress};
     if(method==='PUT'&&daily[2]){goals=normalizeGoals(body);await writeState('goals',goals);return {goals,progress};}
     if(method==='PATCH'&&!daily[2]){const next=applyProgress(progress,body,gradeGrammar);await writeState(key,next);return {goals,progress:next};}
     throw Error('Unsupported daily practice request.');
   });
 }
 if(path==='/api/settings'){
   if(method==='GET')return (await readState('settings'))||DEFAULT_LEARNING_SETTINGS;
   if(method==='PUT'){const value=validateLearningSettings(body);await writeState('settings',value);return value;}
 }
 if(path==='/api/journey/academy/telephone'){
   return serialize('telephone',async()=>{
     const progress=(await readState('telephone'))||{};
     if(method==='GET')return {progress,profile:null};
     if(method==='POST'&&telephoneLesson(body.id)){
       const result={done:true,reflection:String(body.reflection||'').slice(0,2000),completedAt:new Date().toISOString()};
       await writeState('telephone',{...progress,[body.id]:result});return {result};
     }
     throw Error('Unsupported telephone practice request.');
   });
 }
 const error=new Error('This feature requires the online version. No request was sent.');
 error.code='OFFLINE_UNAVAILABLE';throw error;
}
