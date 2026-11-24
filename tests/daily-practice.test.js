import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DEFAULT_GOALS,normalizeGoals,dailySelection,videoProgress,localDay} from '../src/config/dailyPractice.js';
const read=name=>JSON.parse(readFileSync(new URL('../src/data/'+name,import.meta.url),'utf8'));
test('learning libraries have unique entries and target sizes',()=>{
 const words=read('ngsl-headwords.json'),questions=read('conversation-questions.json'),phrases=read('sentence-starters.json');
 assert.ok(words.length>=2000);assert.equal(new Set(words).size,words.length);
 assert.ok(questions.length>=1000);assert.equal(new Set(questions.map(q=>q.text)).size,questions.length);
 assert.ok(phrases.length>=60);assert.equal(new Set(phrases.map(p=>p.id)).size,phrases.length);
});
test('goals default and bounded',()=>{assert.deepEqual(normalizeGoals({}),DEFAULT_GOALS);assert.equal(normalizeGoals({words:20}).words,20);assert.equal(normalizeGoals({videos:100}).videos,4);});
test('daily suggestions deterministic and nonduplicate',()=>{const words=read('ngsl-headwords.json');const a=dailySelection(words,'2026-11-24',10,10);assert.equal(new Set(a).size,10);assert.deepEqual(a,dailySelection(words,'2026-11-24',10,10));assert.equal(a.filter(w=>dailySelection(words,'2026-11-25',10,10).includes(w)).length,0);});
test('only saved full-length video sessions qualify',()=>{const createdAt='2026-11-24T12:00:00Z',date=localDay(new Date(createdAt));const records=[{kind:'video',duration:300,createdAt},{kind:'video',duration:40,createdAt},{kind:'audio',duration:300,createdAt}];assert.deepEqual(videoProgress(records,date),{complete:1,seconds:340,total:2});});
