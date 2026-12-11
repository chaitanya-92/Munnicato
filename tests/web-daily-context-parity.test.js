import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyLessonSet} from '../src/config/dailyLessonLibrary.js';
import {SPOKEN_WORDS,SPOKEN_EXPRESSIONS,spokenLessonSet} from '../src/config/spokenEnglishCore.js';
import {validContextExamples,contextualExamples} from '../src/config/contextExamples.js';
import {trainingAssignment,publicTraining} from '../src/config/dailyTraining.js';
test('desktop five-context curriculum is complete and unique',()=>{
 for(const [bank,kind] of [[SPOKEN_WORDS,'word'],[SPOKEN_EXPRESSIONS,'expression']]){
  assert.ok(bank.length>=100);
  for(const item of bank)assert.ok(validContextExamples(item,kind),item.word||item.text);
 }
});
test('new daily assignments use the same ten desktop words and expressions across the 90-day course',()=>{
 for(const band of [0,1,2])for(let number=1;number<=90;number++){
  const assignments=trainingAssignment(band,number);
  assert.equal(assignments.spokenCoreVersion,1);
  const set=publicTraining({number,assignments}).lessonSet;
  const expected=spokenLessonSet(number,band);
  assert.deepEqual(set.words,expected.words);assert.deepEqual(set.expressions,expected.expressions);
  assert.equal(set.questionTypes.length,10);
  for(const [items,kind] of [[set.words,'word'],[set.expressions,'expression']]){
   assert.equal(items.length,10);
   assert.equal(new Set(items.map(x=>x.word||x.text)).size,10);
   assert.ok(items.every(x=>contextualExamples(x,kind).length===5));
  }
 }
});
test('existing saved assignments retain their original lesson selection',()=>{
 const assignments=trainingAssignment(1,5);delete assignments.spokenCoreVersion;
 assert.deepEqual(publicTraining({number:5,assignments}).lessonSet,dailyLessonSet(1,5));
});
test('speaker-inspired daily selections preserve ten curated items and five examples each',()=>{
 for(const band of [0,1,2])for(const intensity of ['light','balanced','immersive']){
  const style={traits:['vocabulary'],skill:'Conversation',ordinal:3,intensity};
  const set=dailyLessonSet(band,8,[],style,1);
  for(const [items,kind] of [[set.words,'word'],[set.expressions,'expression']]){
   assert.equal(items.length,10);assert.equal(new Set(items.map(x=>x.word||x.text)).size,10);
   assert.ok(items.every(x=>validContextExamples(x,kind)));
  }
 }
});
