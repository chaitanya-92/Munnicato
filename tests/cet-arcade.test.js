import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS,validQuestion,importQuestions,selectRound,grade,toggleSaved,stats,practiceBank,reservedBank,dailyMission,weeklyAssessment,dueCount,weekStart,assessmentResult} from '../src/features/cet-arcade/model.js';
const bank=Object.keys(TOPICS).filter(x=>x!=='all').flatMap(t=>JSON.parse(readFileSync(new URL('../src/data/cet-arcade/'+t+'.json',import.meta.url))));
const settings={topic:'all',concept:'',difficulty:'all',source:'all',mode:'mixed',count:10};
test('bundled bank is non-reading, unique, original and structurally valid',()=>{
 assert.equal(bank.length,683);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 for(const q of bank){assert.equal(validQuestion(q),true,q.id);assert.equal(q.origin,'original');assert.equal(q.passage,undefined);assert.equal(q.choices.length,5);}
});
test('rounds filter topic and do not repeat, skip is not counted as incorrect',()=>{
 const ids=selectRound(bank,{},settings,()=>0.5);assert.equal(ids.length,10);assert.equal(new Set(ids).size,10);
 const q=bank[0],wrong=(q.correct+1)%q.choices.length;
 let h=grade({},q,wrong,20);assert.equal(h[q.id].last,'wrong');
 assert.deepEqual(selectRound(bank,h,{...settings,mode:'mistakes'}),[q.id]);
 h=grade(h,q,null,10);assert.equal(h[q.id].wrong,1);assert.equal(h[q.id].last,'skipped');
 assert.equal(stats(bank,h).accuracy,0);assert.equal(stats(bank,h).skipped,1);
 assert.ok(!selectRound(bank,h,{...settings,mode:'unseen'},()=>0.5).includes(q.id));
 h=toggleSaved(h,q.id);assert.deepEqual(selectRound(bank,h,{...settings,mode:'saved'}),[q.id]);
});
test('private imports require exam provenance and reject passages and duplicates',()=>{
 const q={...bank[0],id:'private-001',prompt:'An authorized original imported prompt',exam:'MCA',year:2025,slot:'1',sourceUrl:'https://example.com/paper'};
 const r=importQuestions([q,{...q,id:'duplicate'},{...q,id:'bad',prompt:'Read the passage below',passage:'text'},{...q,id:'bad2',sourceUrl:'file:///paper'}],bank);
 assert.equal(r.items.length,1);assert.equal(r.items[0].origin,'imported');assert.equal(r.rejected,3);
 assert.deepEqual(selectRound([...bank,...r.items],{},{...settings,source:'MCA'}),['private-001']);
});

test('daily mission prioritizes due mistakes and unseen practice without leaking holdout',()=>{
 const pool=practiceBank(bank),q=pool[0],h=grade({},q,(q.correct+1)%q.choices.length,12,'2026-12-10');
 const ids=dailyMission(bank,h,'2026-12-11',45,()=>0.5);
 assert.equal(ids.length,45);assert.equal(new Set(ids).size,45);assert.ok(ids.includes(q.id));
 assert.ok(ids.every(id=>pool.some(q=>q.id===id)));assert.equal(dueCount(bank,h,'2026-12-11'),1);
 const fixed=grade(h,q,q.correct,10,'2026-12-11');assert.equal(fixed[q.id].due,'2026-12-12');
 const again=grade(fixed,q,q.correct,10,'2026-12-12');assert.equal(again[q.id].due,'2026-12-15');
});
test('weekly assessment uses only unused holdout and refuses undersized pools',()=>{
 const reserved=reservedBank(bank);assert.ok(reserved.length>=20);const q=reserved[0],history=grade({},q,q.correct,10,'2026-12-11');
 const ids=weeklyAssessment(bank,history,20,()=>0.5);assert.equal(ids.length,20);assert.equal(new Set(ids).size,20);assert.ok(!ids.includes(q.id));assert.ok(ids.every(id=>reserved.some(q=>q.id===id)));
 assert.deepEqual(weeklyAssessment(reserved.slice(0,5),{},20),[]);
 assert.equal(weekStart('2026-12-11'),'2026-12-07');assert.equal(assessmentResult([{correct:true,choice:1,seconds:10}],20,'2026-12-11').score,5);
});

test('submitted assessment mistakes can be reviewed but never retested as unseen',()=>{const q=reservedBank(bank)[0],h=grade({},q,(q.correct+1)%q.choices.length,10,'2026-12-11');h[q.id].released=true;assert.ok(practiceBank(bank,h).some(x=>x.id===q.id));assert.ok(!weeklyAssessment(bank,h,20,()=>.5).includes(q.id));assert.equal(dueCount(bank,h,'2026-12-12'),1);assert.equal(stats(bank,h).freshAccuracy,0);});

import {examEligible,quarantineReason} from '../src/features/cet-arcade/quality.js';
test('strict exam pool excludes meta-strategy and elementary items',()=>{const active=bank.filter(examEligible);assert.equal(active.length,631);assert.ok(!active.some(q=>q.id==='voc-air1-b7-028'||q.id==='sc-air1-b3-037'));assert.ok(bank.filter(q=>!examEligible(q)).every(q=>quarantineReason(q)));assert.ok(weeklyAssessment(active,{},20).length===20);});
