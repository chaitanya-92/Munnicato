import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSession,checkStep,doneSteps,nextReviewDate} from '../apps/desktop/src/trainingModel.js';
for(const level of ['A1','B1','C1']){
 test('all 90 training days have complete curated lessons: '+level,()=>{
  for(let number=1;number<=90;number++){
   const session=makeSession({number,profile:{level,minutes:60}},null,'2026-12-05');
   const {words,expressions,questionTypes}=session.curriculum.lessonSet;
   for(const list of [words,expressions,questionTypes])assert.equal(list.length,10);
   assert.equal(new Set(words.map(x=>x.word)).size,10);
   assert.ok(words.every(x=>x.meaning&&x.ipa&&x.example));
   assert.ok(expressions.every(x=>x.text&&x.meaning&&x.example&&x.context));
   assert.ok(questionTypes.every(x=>x.example&&x.reply&&x.pattern));
   assert.equal(session.curriculum.grammar.quiz.length,5);
   assert.ok(session.listening?.passage&&session.reading?.passage&&session.reading?.strategy?.rule&&session.drill?.action&&session.prompt);
   assert.equal(Object.values(session.allocation).reduce((a,b)=>a+b,0),60);
   assert.equal(doneSteps(session,{}).length,0);
  }
 });
}
test('retention intervals and evidence gates',()=>{
 const s=makeSession({number:1,profile:{level:'B1',minutes:60}},null,'2026-12-05');
 assert.equal(checkStep(s,'record',{recordingId:'x',kind:'audio',duration:300}),false);
 assert.equal(checkStep(s,'record',{recordingId:'x',kind:'video',duration:300}),true);
 assert.equal(checkStep(s,'review',{recordingId:'x',listened:true,watched:false,reflection:'I noticed pauses'}),false);
 assert.equal(nextReviewDate('2026-12-31','again',5),'2027-01-01');
 assert.equal(nextReviewDate('2026-12-05','remembered',2),'2026-12-12');
});

test('84 daily transfer scenarios are distinct and sound practice is structured',async()=>{
 const {scenarioForDay,articulationForDay}=await import('../apps/desktop/src/deliberatePractice.js');
 const situations=Array.from({length:84},(_,i)=>scenarioForDay(i+1).situation);
 assert.equal(new Set(situations).size,84);
 for(let day=1;day<=84;day++){const x=articulationForDay(day);assert.ok(x.title&&x.cue&&x.sentence&&x.pairs.length>=3);}
});

test('spoken core prioritizes functional English and preserves started lessons',async()=>{const {SPOKEN_WORDS,SPOKEN_EXPRESSIONS,spokenLessonSet}=await import('../src/config/spokenEnglishCore.js');const {upgradeUntouchedSpokenLessons}=await import('../apps/desktop/src/trainingModel.js');const {defaultStyle,styleAssignment}=await import('../src/config/speakingStyle.js');assert.ok(SPOKEN_WORDS.length>=100);assert.ok(SPOKEN_EXPRESSIONS.length>=100);assert.equal(new Set(SPOKEN_WORDS.map(x=>x.word)).size,SPOKEN_WORDS.length);assert.equal(new Set(SPOKEN_EXPRESSIONS.map(x=>x.text.toLowerCase())).size,SPOKEN_EXPRESSIONS.length);assert.ok(SPOKEN_WORDS.every(x=>x.ipa&&x.note&&x.example));assert.ok(SPOKEN_EXPRESSIONS.every(x=>x.context&&x.note&&x.example));const first=spokenLessonSet(1);assert.ok(first.words.some(x=>x.word==='perhaps'));assert.ok(first.expressions.some(x=>x.text==="I've been there."));assert.ok(first.expressions.some(x=>x.text==='At 2 a.m.'));for(const band of [0,1,2])for(let n=1;n<=84;n++){const set=spokenLessonSet(n,band);assert.equal(new Set(set.words.map(x=>x.word)).size,10);assert.equal(new Set(set.expressions.map(x=>x.id)).size,10);}const session=makeSession({number:1,profile:{level:'B1',minutes:60}},null,'2026-12-05');const legacy={session:{...session,spokenCoreVersion:undefined},evidence:{vocabulary:{examples:{legacy:'Keep this response'}},grammar:{answers:{q:1}}}};const upgraded=upgradeUntouchedSpokenLessons(legacy);assert.equal(upgraded.session.curriculum.lessonSet.words,legacy.session.curriculum.lessonSet.words);assert.equal(upgraded.evidence,legacy.evidence);assert.ok(upgraded.session.curriculum.lessonSet.expressions.every(x=>x.spokenCore));assert.equal(styleAssignment(defaultStyle('andrew-tate'),1,1).speakerId,'andrew-tate');});

test('all curated words and expressions have five different contextual sentences',async()=>{const {SPOKEN_WORDS,SPOKEN_EXPRESSIONS}=await import('../src/config/spokenEnglishCore.js');const {contextualExamples,validContextExamples,EXAMPLE_CONTEXTS}=await import('../src/config/contextExamples.js');for(const [bank,kind] of [[SPOKEN_WORDS,'word'],[SPOKEN_EXPRESSIONS,'expression']])for(const item of bank){assert.ok(validContextExamples(item,kind),item.word||item.text);assert.equal(item.examples.length,5);assert.deepEqual(item.examples.map(x=>x.context),EXAMPLE_CONTEXTS);}assert.equal(contextualExamples({text:"Let's agree on a time."},'expression').length,5);assert.equal(contextualExamples({word:'perhaps'},'word').length,5);});
