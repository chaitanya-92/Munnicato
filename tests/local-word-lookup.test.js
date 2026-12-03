import test from 'node:test';
import assert from 'node:assert/strict';
import {localWordLookup} from '../src/lib/localWordLookup.js';
test('reported words are available without external dictionary access',()=>{
 for(const word of ['inspiration','emphasis','articulation','listening']){const v=localWordLookup(word);assert.ok(v.senses[0].definition);assert.ok(v.senses[0].example);assert.ok(v.phonetics[0].text);assert.equal(v.source,'editorial');}
});
test('bundled entries retain their definitions, examples and IPA',()=>{
 const entry={senses:[{definition:'A clear explanation.',example:'Give an explanation.',part:'noun'}],phonetics:[{text:'/test/'}]};
 assert.deepEqual(localWordLookup('sample',{sample:entry}),{source:'bundled',senses:entry.senses,phonetics:entry.phonetics,license:null});
 assert.equal(localWordLookup('unknown',{}),null);
 assert.equal(localWordLookup('__proto__',{}),null);
});
