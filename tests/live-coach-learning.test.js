import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyCoachBrief,learningPrompt,validatedCorrections,mergeMistakes} from '../server/live-coach-learning.js';
import {geminiCoachSetup,coachMessages} from '../server/routes/live-coach.js';

const day={number:12,openedDay:'2026-12-15',theme:'Handling disagreements',level:'B2',prompt:'Discuss a disagreement.',progress:{vocabulary:{done:true,itemRatings:{clarify:'again'}},grammar:{quiz:{answers:{q1:{correct:false}}}}}};
const training={lessonSet:{words:[{word:'clarify',meaning:'Make clear'}],expressions:[{text:'I see your point',meaning:'Acknowledge a view'}],questionTypes:[{id:'why',example:'What makes you think that?',when:'Explore reasons'}]},grammar:{title:'Past tense',explanation:'Use did plus the base verb.',correct:'I did not know.',quiz:[{id:'q1',options:['I did not knew','I did not know'],correctIndex:1,explanation:'Use the base verb.'}]},unit:{passage:'Two friends disagree.'},question:{role:'Talk to a friend'}};
const correction={category:'grammar',pattern:'Did + base verb',original:'I did not knew',better:'I did not know',why:'Use the base verb after did.'};
test('coach consumes the exact daily items and recall ratings rather than a second curriculum',()=>{
 const b=dailyCoachBrief(day,training);
 assert.equal(b.day,12);assert.equal(b.words[0].term,'clarify');assert.equal(b.words[0].rating,'again');
 assert.equal(b.expressions[0].term,'I see your point');assert.equal(b.questions[0].term,'What makes you think that?');
 assert.equal(b.missedGrammar[0].correct,'I did not know');assert.equal(b.preparation.find(x=>x.key==='vocabulary').done,true);
 const learning={brief:b,memoryEnabled:true,mistakes:[{...correction,count:3}]};
 assert.match(geminiCoachSetup({mode:'daily',memory:true},{},learning).systemInstruction.parts[0].text,/clarify/);
 assert.match(coachMessages({mode:'daily',memory:true,history:[{role:'user',content:'Hello'}]},learning)[0].content,/Did \+ base verb/);
 assert.doesNotMatch(learningPrompt(learning,{mode:'daily',memory:false}),/Previously observed language patterns/);
 assert.doesNotMatch(learningPrompt(learning,{mode:'casual',memory:false}),/clarify/);
});
test('mistake review requires an actual learner excerpt and de-duplicates a pattern within a session',()=>{
 const found=validatedCorrections([correction,{...correction,pattern:'did + base verb'}, {...correction,pattern:'Other',original:'Never spoken'}, {...correction,pattern:'No change',better:'I did not knew'}],['Yesterday I did not knew the answer.']);
 assert.deepEqual(found,[correction]);
 const once=mergeMistakes([],found,'2026-12-15T00:00:00Z');
 const twice=mergeMistakes(once,[{...correction,pattern:'did + base verb'}],'2026-12-16T00:00:00Z');
 assert.equal(twice.length,1);assert.equal(twice[0].count,2);assert.equal(twice[0].firstSeen,once[0].firstSeen);
});
