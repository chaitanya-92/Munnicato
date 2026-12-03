import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {dailyWordLookup} from '../src/config/dailyLessonLibrary.js';
import {dictionaryShard,dictionaryShardPath,SHARD_COUNT} from '../src/lib/dictionaryShard.js';
import {respelling} from '../src/lib/pronunciationRespelling.js';
test('compelling is resolved from the existing curated daily content with readable pronunciation',()=>{
 const row=dailyWordLookup('compelling');
 assert.equal(row.meaning,'Powerfully convincing or interesting');
 assert.equal(respelling(row.ipa),'kuhm · PEL · ing');
 assert.ok(row.example);assert.equal(dailyWordLookup('__proto__'),null);
});
test('static dictionary asset path is deterministic and bounded',()=>{
 for(const word of ['compelling','serendipitous','well-being','inspiration','a','__proto__']){
  assert.ok(dictionaryShard(word)>=0&&dictionaryShard(word)<SHARD_COUNT);
  assert.equal(dictionaryShardPath(word),dictionaryShardPath(word));
 }
});
const path=word=>new URL('../public'+dictionaryShardPath(word),import.meta.url);
test('generated dictionary includes meanings beyond the daily library and pronunciation for common words',{skip:!existsSync(path('compelling'))?'Static dictionary not compiled yet':false},()=>{
 for(const word of ['compelling','inspiration','perspective','meticulous']){
  const data=JSON.parse(readFileSync(path(word),'utf8'));
  assert.ok(data[word]?.senses?.[0]?.definition,word);
  assert.ok(data[word]?.phonetics?.[0]?.text,word);
 }
});
