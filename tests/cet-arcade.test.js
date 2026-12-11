import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOPICS,validQuestion,importQuestions,selectRound,grade,toggleSaved,stats} from '../src/features/cet-arcade/model.js';
const bank=Object.keys(TOPICS).filter(x=>x!=='all').flatMap(t=>JSON.parse(readFileSync(new URL('../src/data/cet-arcade/'+t+'.json',import.meta.url))));
const settings={topic:'all',concept:'',difficulty:'all',source:'all',mode:'mixed',count:10};
test('bundled bank is non-reading, unique, original and structurally valid',()=>{
 assert.equal(bank.length,342);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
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
