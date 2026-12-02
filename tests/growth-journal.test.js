import test from 'node:test';
import assert from 'node:assert/strict';
import {GROWTH_TECHNIQUES,GROWTH_CHALLENGES,GROWTH_SOURCES,GROWTH_METRICS,growthSchedule,growthTechnique,growthChallenge,growthBudget,validateGrowthEntry} from '../src/config/growthJournal.js';
import {buildTrainingDay,normalizeProfile,tasksForDay,readyToAdvance} from '../src/config/learningJourney.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
import {filterSidebar,isView,containsRoute} from '../src/config/navigation.js';
import {safeDestination} from '../server/auth-policy.js';

test('sixteen substantive techniques and forty-eight balanced original challenges',()=>{
 assert.equal(GROWTH_TECHNIQUES.length,16);assert.equal(new Set(GROWTH_TECHNIQUES.map(x=>x.id)).size,16);
 assert.ok(GROWTH_TECHNIQUES.every(x=>x.what&&x.why&&x.when&&x.frequency&&x.example&&x.steps.length>=3&&x.fields.length>=2&&x.sources.every(id=>GROWTH_SOURCES[id])));
 assert.equal(GROWTH_CHALLENGES.length,48);
 for(let phase=0;phase<3;phase++)for(const context of ['social','personal','academic','professional'])assert.equal(GROWTH_CHALLENGES.filter(x=>x.phase===phase&&x.context===context).length,4);
 assert.ok(GROWTH_CHALLENGES.every(x=>x.action&&x.reflection&&isView(x.route)));
});
test('84-day growth rotation has weekly, fortnightly, monthly and final reviews',()=>{
 const schedule=Array.from({length:84},(_,i)=>growthSchedule(i+1,{level:'B1'}));
 assert.equal(schedule.filter(x=>x.checks.includes('Baseline')).length,1);
 assert.equal(schedule.filter(x=>x.checks.includes('Weekly scorecard')).length,12);
 assert.deepEqual(schedule.filter(x=>x.checks.includes('Black Notebook reassessment')).map(x=>x.day),[15,30,45,60,75]);
 assert.deepEqual(schedule.filter(x=>x.checks.includes('Monthly review')).map(x=>x.day),[30,60]);
 assert.equal(schedule.at(-1).checks.includes('Cycle assessment'),true);
 assert.equal(growthSchedule(85).cycle,2);assert.equal(growthSchedule(85).day,1);
 assert.ok(schedule.every(x=>growthTechnique(x.techniqueId)&&growthChallenge(x.challengeId)&&[2,4].includes(x.minutes)));
 assert.ok(new Set(schedule.map(x=>x.challengeId)).size>=40);
 assert.notEqual(growthSchedule(31,{level:'A1'}).deliveryGuide,growthSchedule(31,{level:'C1'}).deliveryGuide);
});
test('growth minutes preserve existing duration, mandatory nine tasks and telephone preparation',()=>{
 for(const level of ['A1','B1','C1'])for(const total of [45,60,90]){
 const p=normalizeProfile({level,communication:'developing',goals:['general'],focuses:['conversation'],minutes:total});
 for(let n=1;n<=84;n++){const day=buildTrainingDay(p,n,LEARNING_CATALOG);
 assert.equal(Object.values(day.minutes).reduce((a,b)=>a+b,0),total);
 assert.equal(tasksForDay(day).length,9);assert.equal(day.minutes.record,6);
 assert.ok(day.minutes.growth>=2&&day.minutes.growth<=4);
 if(day.assignments.telephoneIds?.length)assert.equal(day.assignments.telephoneIds.length,10);
 day.progress=Object.fromEntries(tasksForDay(day).map(k=>[k,{done:true}]));assert.ok(readyToAdvance(day));
 }}
 const m={guided:6,expressions:5,articulation:5,listening:4,vocabulary:6,record:6,review:3,questions:5,grammar:5};
 const next=growthBudget(m,{minutes:4},true,true);
 assert.equal(next.guided,m.guided);assert.equal(next.questions,m.questions);assert.equal(next.record,m.record);assert.equal(next.review,m.review);
});
test('entry schema rejects invalid fields, scores and blank entries; skips remain permitted',()=>{
 assert.equal(validateGrowthEntry({responses:{foo:'x'}},'technique','woop'),null);
 assert.equal(validateGrowthEntry({responses:{wish:'x'},ratings:{confidence:5}},'technique','woop'),null);
 assert.equal(validateGrowthEntry({responses:{},ratings:{confidence:6}},'assessment'),null);
 assert.equal(validateGrowthEntry({responses:{}},'assessment'),null);
 assert.ok(validateGrowthEntry({responses:{wish:'Ask a question',plan:'If I hesitate, ask clearly'}},'technique','woop'));
 assert.ok(validateGrowthEntry({responses:{},challengeStatus:'skipped'},'challenge'));
 assert.ok(validateGrowthEntry({responses:{evidence:'Asked a clear question'},ratings:{confidence:3}},'daily','scorecard',['Weekly scorecard']));
});
test('journal route is searchable and survives OAuth redirect',()=>{
 const id='growth-journal';assert.ok(isView(id));assert.equal(safeDestination(id),id);assert.ok(filterSidebar('growth journal').some(g=>g.items.some(n=>containsRoute(n,id))));
});
