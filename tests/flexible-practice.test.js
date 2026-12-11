import {closeTrainingDay} from '../src/config/journeyFlow.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {rateDailyItem,privatePractice,validDailyMedia} from '../src/config/flexiblePractice.js';
const now='2026-12-11T12:00:00Z',items=[{word:'clarify'},{word:'confirm'}];
test('recall ratings save independently, skip is not completion, undo removes completion',()=>{
 let e=rateDailyItem(items,'vocabulary',null,{itemKey:'clarify',rating:'again'},now);
 assert.equal(e.reviewedCount,1);assert.equal(e.done,false);
 e=rateDailyItem(items,'vocabulary',e,{itemKey:'confirm',rating:'skipped'},now);assert.equal(e.done,false);
 e=rateDailyItem(items,'vocabulary',e,{itemKey:'confirm',rating:'easy'},now);assert.equal(e.done,true);
 e=rateDailyItem(items,'vocabulary',e,{itemKey:'clarify',rating:null},now);assert.equal(e.done,false);assert.equal(e.reviewedCount,1);
 assert.equal(rateDailyItem(items,'vocabulary',e,{itemKey:'unassigned',rating:'good'},now),null);
});
test('private practice records evidence honestly and does not invent a media duration',()=>{
 for(const kind of ['record','guided','articulation','questions']){
  const e=privatePractice(kind,{practiceMode:'speaking'},now);
  assert.equal(e.done,true);assert.equal(e.recordingId,undefined);assert.equal(e.duration,undefined);
 }
 assert.equal(privatePractice('grammar',{practiceMode:'speaking'},now),null);
 assert.equal(privatePractice('record',{practiceMode:'written',reflection:''},now),null);
 assert.equal(privatePractice('record',{practiceMode:'written',reflection:'A response'},now).practiceMode,'written');
 assert.equal(privatePractice('review',{practiceMode:'reflection',reflection:'Use pauses'},now).done,true);
});
test('fresh audio and video require real transcript and duration',()=>{
 const day={createdAt:'2026-12-11T10:00:00Z'};
 const r={kind:'audio',mime:'audio/webm',duration:300,transcript:'Example',createdAt:now};
 assert.equal(validDailyMedia(r,day,295),true);
 assert.equal(validDailyMedia({...r,duration:1},day,295),false);
 assert.equal(validDailyMedia({...r,transcript:''},day,295),false);
 assert.equal(validDailyMedia({...r,createdAt:'2026-12-10T10:00:00Z'},day,295),false);
});

test('days with only partial item practice are not reported as missed',()=>{const day={progress:{vocabulary:{done:false,reviewedCount:2}}};assert.equal(closeTrainingDay(day,['vocabulary','record'],now).dayOutcome,'partial');});
