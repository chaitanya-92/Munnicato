import test from 'node:test';
import assert from 'node:assert/strict';
import {writingValues,writingAnalysisValues,writingChanged,writingRevision,writingSavePayload,reviseWriting} from '../src/config/writingPractice.js';
import {normalizeWritingFeedback} from '../server/writing-analysis.js';
test('completed written work can be revised without changing completion or first-attempt grammar scores',()=>{
 const old={done:true,completedAt:'2026-12-02T10:00:00Z',sentence:'I go yesterday.',answer:1,firstCorrect:false,attempts:2,correct:true};
 const payload=writingSavePayload('grammar',old,{sentence:'I went yesterday.',answer:0});
 const updated=reviseWriting('grammar',old,payload,'2026-12-02T11:00:00Z');
 assert.equal(updated.sentence,'I went yesterday.');assert.equal(updated.completedAt,old.completedAt);assert.equal(updated.answer,1);assert.equal(updated.firstCorrect,false);assert.equal(updated.attempts,2);assert.equal(updated.done,true);
 assert.equal(reviseWriting('grammar',updated,payload,'later'),null);
 assert.equal(writingRevision(updated),'2026-12-02T11:00:00Z');
});
test('unchanged and invalid inputs do not produce valid changes',()=>{
 const old={done:true,reflection:'A sentence.',completedAt:'first'};
 assert.equal(writingChanged('vocabulary',old,{reflection:' A sentence. '}),false);
 assert.equal(writingValues('vocabulary',{reflection:'a'.repeat(601)}),null);
 assert.equal(writingValues('review',{reflection:'A sentence.'}),null);
 assert.equal(reviseWriting('vocabulary',old,{editWriting:true,expectedRevision:'stale',reflection:'New.'},'later'),null);
 assert.equal(reviseWriting('vocabulary',old,writingSavePayload('vocabulary',old,{reflection:'A sentence.'}),'later'),old);
});
test('telephone revision preserves assigned IDs and all three required answers',()=>{
 const old={done:true,completedAt:'first',telephoneIds:['one'],question:'Can you talk?',followup:'What time?',response:'Thank you.'};
 const input=writingSavePayload('questions',old,{question:'Is now a good time?',followup:old.followup,response:old.response,telephoneIds:['wrong']});
 const changed=reviseWriting('questions',old,input,'later');assert.deepEqual(changed.telephoneIds,['one']);assert.equal(changed.question,input.question);assert.equal(changed.completedAt,'first');
});
test('AI feedback only retains corrections quoting real input and allowed fields',()=>{
 const r=normalizeWritingFeedback({summary:'Check tense',corrections:[{field:'reflection',original:'I go',better:'I went',why:'Past tense',category:'grammar'},{field:'reflection',original:'invented',better:'other',why:'bad'},{field:'private',original:'I go',better:'I went',why:'bad'}],revised:{reflection:'I went yesterday.',private:'secret'},usage:[{term:'go',comment:'Use past tense'},{term:'not present',comment:'bad'}]}, {reflection:'I go yesterday.'});
 assert.equal(r.corrections.length,1);assert.deepEqual(r.revised,{reflection:'I went yesterday.'});assert.equal(r.usage.length,1);
});

test('individual conversation feedback accepts one authorized turn without weakening save requirements',()=>{
 const field={followup:'What helped you decide?'};
 assert.deepEqual(writingAnalysisValues('questions',field,'followup'),field);
 assert.equal(writingValues('questions',field),null);
 assert.equal(writingAnalysisValues('questions',field,'response'),null);
 assert.equal(writingAnalysisValues('questions',{...field,question:'Hello'},'followup'),null);
 assert.equal(writingAnalysisValues('vocabulary',{reflection:'Hello'},'reflection'),null);
 assert.equal(writingAnalysisValues('questions',{question:'x'},'question'),null);
 assert.equal(writingAnalysisValues('questions',{question:'x'.repeat(601)},'question'),null);
 assert.deepEqual(writingAnalysisValues('vocabulary',{reflection:'A sentence.'}),{reflection:'A sentence.'});
});
