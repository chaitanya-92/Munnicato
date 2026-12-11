import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyRoutine} from '../src/config/dailyRoutine.js';
import {DEFAULT_GOALS} from '../src/config/dailyPractice.js';
const base={date:'2026-11-30',goals:DEFAULT_GOALS,records:[],progress:{words:[],phrases:[],questions:[],mouthMinutes:0,grammarAnswers:{}}};
test('daily routine starts with articulation and preserves saved targets',()=>{
 const routine=dailyRoutine(base);
 assert.deepEqual(routine.tasks.map(t=>t.id),['mouthMinutes','words','grammar','phrases','questions','videos']);
 assert.equal(routine.next.id,'mouthMinutes');assert.equal(routine.completed,0);
 const next=dailyRoutine({...base,progress:{...base.progress,mouthMinutes:DEFAULT_GOALS.mouthMinutes}});
 assert.equal(next.next.id,'words');assert.equal(next.completed,1);
});
test('unavailable recordings never count as completed goals',()=>{
 const routine=dailyRoutine({...base,recordingsAvailable:false});
 assert.equal(routine.tasks.at(-1).count,null);assert.equal(routine.tasks.at(-1).done,false);
});

test('skipped extra goals do not count as complete and are excluded from the next suggestion',()=>{const routine=dailyRoutine({...base,progress:{...base.progress,skippedGoals:['mouthMinutes','words']}});assert.equal(routine.completed,0);assert.equal(routine.skipped,2);assert.equal(routine.next.id,'grammar');assert.equal(dailyRoutine(base).next.id,'mouthMinutes');});
