import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAINING_TASKS,trainingMinutes,publicTraining} from '../src/config/dailyTraining.js';
import {buildTrainingDay,normalizeProfile,readyToAdvance,nextJourneyTask,preparationComplete} from '../src/config/learningJourney.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
test('new version has nine activities and a protected final video; legacy days keep their requirements',()=>{
 for(const level of ['A1','B1','C1'])for(const minutes of [45,60,90]){
 const p=normalizeProfile({level,communication:'developing',goals:['general'],focuses:['delivery'],minutes});
 const d=buildTrainingDay(p,1,LEARNING_CATALOG);
 assert.equal(d.curriculumVersion,2);assert.equal(nextJourneyTask(d),'vocabulary');
 assert.equal(Object.values(d.minutes).reduce((a,b)=>a+b,0),minutes);assert.equal(d.minutes.record,6);
 assert.ok(publicTraining(d).unit.passage);assert.ok(!('correct' in publicTraining(d).unit));
 for(const key of TRAINING_TASKS.slice(0,7))d.progress[key]={done:true};
 assert.equal(preparationComplete(d),true);assert.equal(nextJourneyTask(d),'record');assert.equal(readyToAdvance(d),false);
 for(const key of TRAINING_TASKS.slice(7))d.progress[key]={done:true};assert.equal(readyToAdvance(d),true);
 }
 assert.equal(readyToAdvance({progress:Object.fromEntries(['language','listening','articulation','skill','record','review','retry'].map(k=>[k,{done:true}]))}),true);
});
