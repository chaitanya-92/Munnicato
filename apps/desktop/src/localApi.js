// Fail closed: never forward an offline request to a network or cloud AI endpoint.
import { readState, writeState } from './storage.js';
import { normalizeGoals } from '../../../src/config/dailyPractice.js';
import { gradeGrammar } from '../../../src/config/grammar.js';
import { DEFAULT_LEARNING_SETTINGS, validateLearningSettings } from '../../../src/config/learningNudges.js';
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
