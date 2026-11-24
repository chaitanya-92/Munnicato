import test from 'node:test';
import assert from 'node:assert/strict';
import {parseIpa,extractSenses,compileEntry,coverage} from '../scripts/vocabulary-compiler.mjs';
test('IPA parser retains only exact allowed words and valid transcriptions',()=>{
 const rows=parseIpa('test\t/tɛst/\nother\t/ʌðər/\ntest\t/tɛst/, /tɛstɪŋ/\nwrong\ttext',new Set(['test','wrong']));
 assert.deepEqual(rows.get('test'),['/tɛst/','/tɛstɪŋ/']);assert.equal(rows.has('other'),false);assert.equal(rows.has('wrong'),false);
});
test('definition and example stay within the same source sense',()=>{
 const senses=extractSenses({meanings:[{def:'A trial',speech_part:'noun'},{def:'Evaluate something',example:'Test the result.',speech_part:'verb'}]});
 const entry=compileEntry('test',senses,['/tɛst/']);assert.equal(entry.meaning,'Evaluate something');assert.equal(entry.example,'Test the result.');assert.equal(entry.senses[0].part,'verb');
});
test('coverage distinguishes incomplete examples and IPA from daily ready',()=>{
 const full=compileEntry('test',[{definition:'A trial',part:'noun',example:'Take a test.'}],['/tɛst/']);
 const missing=compileEntry('unknown',[],[]);
 const noExample=compileEntry('word',[{definition:'A unit of language',part:'noun',example:''}],['/wɜrd/']);
 const stats=coverage({test:full,unknown:missing,word:noExample});
 assert.equal(stats.meaningAndIpa,2);assert.equal(stats.dailyReady,1);assert.deepEqual(stats.missingMeaning,['unknown']);assert.deepEqual(stats.missingExample,['unknown','word']);
});
