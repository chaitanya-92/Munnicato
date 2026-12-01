import test from 'node:test';
import assert from 'node:assert/strict';
import {isPracticeHeadword,prioritizePracticeWords} from '../src/config/vocabularyPolicy.js';

test('basic function words never enter the practice bank',()=>{
 for(const word of ['the','and','of','to','in','have','it','they','be','you','with','not','would','three']){
  assert.equal(isPracticeHeadword(word,1000),false,word);
 }
});
test('communication vocabulary is retained and prioritized ahead of frequency-only words',()=>{
 for(const word of ['articulate','concise','clarify','perspective','empathy']){
  assert.equal(isPracticeHeadword(word,12),true,word);
 }
 assert.equal(isPracticeHeadword('house',120),false);
 assert.equal(isPracticeHeadword('meticulous',1900),true);
 assert.deepEqual(prioritizePracticeWords([{id:'imagination'},{id:'clarify'},{id:'articulate'}]).map(x=>x.id),['articulate','clarify','imagination']);
});
