import test from 'node:test';
import assert from 'node:assert/strict';
import {applyProgress,emptyProgress} from '../apps/desktop/src/progress.js';
const grade=(id,answer)=>id==='q'&&[0,1].includes(answer)?{answer,correct:answer===1}:null;
test('local practice toggles are idempotent and independent',()=>{
 const first=applyProgress(emptyProgress(),{kind:'words',id:'clarify',done:true},grade);
 const again=applyProgress(first,{kind:'words',id:'clarify',done:true},grade);
 assert.deepEqual(again.words,['clarify']);assert.deepEqual(again.questions,[]);
 assert.deepEqual(applyProgress(again,{kind:'words',id:'clarify',done:false},grade).words,[]);
});
test('offline grammar and pronunciation are graded without AI',()=>{
 const p=applyProgress(emptyProgress(),{kind:'grammar',id:'q',answer:1},grade);
 assert.deepEqual(p.grammarAnswers.q,{answer:1,correct:true});
 assert.throws(()=>applyProgress(p,{kind:'grammar',id:'q',answer:8},grade));
 assert.throws(()=>applyProgress(p,{kind:'cloud-analysis'},grade));
 assert.deepEqual(applyProgress(p,{kind:'pronunciation-stage',id:'one'},grade).trainingStages,['one']);
});
