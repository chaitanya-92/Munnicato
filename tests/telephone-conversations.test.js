import test from 'node:test';
import assert from 'node:assert/strict';
import {TELEPHONE_LESSONS,TELEPHONE_CATEGORIES,TELEPHONE_DAYS,telephoneAssignment,telephoneLessonsFor,telephoneRecordingPrompt,validTelephoneCompletion} from '../src/config/telephoneConversations.js';
import {buildTrainingDay,normalizeProfile,tasksForDay,preparationComplete} from '../src/config/learningJourney.js';
import {publicTraining} from '../src/config/dailyTraining.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
import {filterSidebar,isView,containsRoute} from '../src/config/navigation.js';
import {safeDestination} from '../server/auth-policy.js';
test('telephone content covers fifteen categories and sixty distinct situations at each level',()=>{
 assert.equal(TELEPHONE_LESSONS.length,180);
 assert.equal(new Set(TELEPHONE_LESSONS.map(x=>x.id)).size,180);
 for(const band of [0,1,2]){
  const lessons=TELEPHONE_LESSONS.filter(x=>x.band===band);
  assert.equal(new Set(lessons.map(x=>x.title)).size,60);
  for(const category of TELEPHONE_CATEGORIES)assert.equal(lessons.filter(x=>x.category===category).length,4);
  assert.ok(lessons.every(x=>x.context&&x.say&&x.replies.length===2&&new Set(x.replies).size===2&&x.alternatives.length===2&&x.informal&&x.formal&&x.dialogue.length===3&&x.mistake&&x.correction&&x.cue&&x.exercise));
 }
});
test('each 84-day cycle has six unique ten-exchange assignments and three audio prompts',()=>{
 for(const [band,level] of ['A1','B1','C1'].entries()){
  const profile=normalizeProfile({level,communication:'developing',goals:['general'],focuses:['delivery'],minutes:45});
  const all=[];let audio=0,days=[];
  for(let n=1;n<=84;n++){
   const day=buildTrainingDay(profile,n,LEARNING_CATALOG);
   assert.equal(Object.values(day.minutes).reduce((a,b)=>a+b,0),45);
   assert.equal(tasksForDay(day).length,9);assert.ok(tasksForDay(day).includes('questions'));
   const assigned=telephoneLessonsFor(day);if(!assigned.length)continue;
   days.push(n);assert.equal(assigned.length,10);assert.ok(assigned.every(x=>x.band===band));
   assert.equal(publicTraining(day).telephone.length,10);
   all.push(...assigned.map(x=>x.id));if(telephoneRecordingPrompt(day))audio++;
  }
  assert.deepEqual(days,TELEPHONE_DAYS);assert.equal(new Set(all).size,60);assert.equal(audio,3);
  assert.deepEqual(telephoneAssignment(band,89),telephoneAssignment(band,5));
 }
});
test('completion validates assigned IDs, duplicates and required responses, preserving older days',()=>{
 const day={assignments:telephoneAssignment(1,5)};
 const data={telephoneIds:day.assignments.telephoneIds,question:'Is now a good time?',followup:'Could I call tomorrow?',response:'Thanks for letting me know.'};
 assert.equal(validTelephoneCompletion(day,data),true);
 assert.equal(validTelephoneCompletion(day,{...data,telephoneIds:Array(10).fill(data.telephoneIds[0])}),false);
 assert.equal(validTelephoneCompletion(day,{...data,response:''}),false);
 assert.equal(validTelephoneCompletion({assignments:{}},data),false);
 assert.deepEqual(telephoneLessonsFor({assignments:{}}),[]);
});
test('telephone route is discoverable and survives OAuth redirect',()=>{
 const id='telephonic-conversations';assert.ok(isView(id));assert.equal(safeDestination(id),id);assert.ok(filterSidebar('phone calls').some(g=>g.items.some(n=>containsRoute(n,id))));
});
