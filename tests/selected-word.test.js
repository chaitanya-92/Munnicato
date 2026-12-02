import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedWord} from '../src/lib/selectedWord.js';
import {lookupSelectedWord} from '../server/dictionary.js';
test('only single English words are accepted',()=>{
 for(const [input,expected] of [['Emphasis','emphasis'],[' “relevant.” ','relevant'],["don't","don't"],['well-being','well-being'],['two words',null],['../admin',null],['a@b.com',null],['123',null],['a'.repeat(49),null],['line\nbreak',null]])assert.equal(selectedWord(input),expected,input);
});
test('selection lookup accepts unfamiliar words through a fixed upstream',async()=>{
 let calls=0;const fetcher=async(url,opts)=>{calls++;assert.equal(url,'https://api.dictionaryapi.dev/api/v2/entries/en/serendipitous');assert.equal(opts.redirect,'error');return {ok:true,status:200,text:async()=>JSON.stringify([{meanings:[{partOfSpeech:'adjective',definitions:[{definition:'Occurring by happy chance.'}]}]}])};};
 const result=await lookupSelectedWord('serendipitous',fetcher);assert.equal(result.senses[0].definition,'Occurring by happy chance.');
 await assert.rejects(()=>lookupSelectedWord('../private',fetcher));assert.equal(calls,1);
});
