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

test('review priority affects the very next day and completed grammar errors are revisited',()=>{const p=normalizeProfile({level:'B1',communication:'developing',goals:['general'],focuses:['language','body'],minutes:60});const first=buildTrainingDay(p,1,LEARNING_CATALOG);first.nextFocus='conversation';first.progress.grammar={done:true,firstCorrect:false};const next=buildTrainingDay(p,2,LEARNING_CATALOG,first);assert.equal(next.focus,'conversation');assert.equal(next.assignments.spokenGrammar,first.assignments.spokenGrammar);assert.notEqual(next.assignments.topic,first.assignments.topic);assert.equal(Object.values(next.minutes).reduce((sum,x)=>sum+x,0),60);});

test('daily lesson sets contain ten distinct complete words, expressions and question purposes',()=>{for(const level of ['A1','B1','C1']){const p=normalizeProfile({level,communication:'developing',goals:['general'],focuses:['delivery'],minutes:60});let previous=null;for(let day=1;day<=12;day++){const assignment=buildTrainingDay(p,day,LEARNING_CATALOG);const {words,expressions,questionTypes}=publicTraining(assignment).lessonSet;assert.equal(words.length,10);assert.equal(new Set(words.map(w=>w.word)).size,10);assert.ok(words.every(w=>w.meaning&&w.example&&w.ipa));assert.equal(expressions.length,10);assert.equal(new Set(expressions.map(w=>w.text)).size,10);assert.ok(expressions.every(w=>w.meaning&&w.example&&w.context));assert.equal(questionTypes.length,10);assert.equal(new Set(questionTypes.map(q=>q.id)).size,10);assert.ok(questionTypes.every(q=>q.when&&q.example&&q.pattern));if(previous)assert.ok(words.every(w=>!previous.includes(w.word)));previous=words.map(w=>w.word);}}assert.ok(TRAINING_TASKS.indexOf('questions')<TRAINING_TASKS.indexOf('articulation'));});
