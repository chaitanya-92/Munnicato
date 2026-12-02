import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {dailyLessonSet} from '../src/config/dailyLessonLibrary.js';
import {pronunciationGuide,respelling} from '../src/lib/pronunciationRespelling.js';
test('matches the requested examples and highlights the source stress',()=>{
 assert.equal(respelling('əˈdæpt'),'uh · DAPT');
 assert.equal(respelling('/rɪˈflekt/'),'rih · FLEKT');
 assert.equal(respelling('ˈreləvənt'),'REL · uh · vuhnt');
 assert.equal(respelling('spəˈsɪfɪk'),'spuh · SIF · ik');
 assert.equal(respelling('/bəˈnænə/'),'buh · NAN · uh');
 assert.equal(respelling('/ˈænsər/'),'AN · ser');
});
test('handles affricates, diphthongs, secondary stress and explicit syllable boundaries',()=>{
 assert.equal(respelling('/tʃeɪndʒ/'),'CHAYNJ');
 assert.equal(respelling('/ˌʌn.ˈnoʊn/'),'uhn · NOHN');
 assert.equal(pronunciationGuide('/ˌʌn.ˈnoʊn/')[0].stress,2);
});
test('unsupported or missing inputs never produce an invented guide',()=>{
 for(const input of ['',null,'/x/','/word?/', '/ə(ɹ)/'])assert.equal(pronunciationGuide(input),null);
});
test('compiled IPA bank yields readable guides for most available reference transcriptions',{skip:!existsSync(new URL('../src/data/vocabulary-enriched.json',import.meta.url))?'Generated dictionary not compiled yet':false},()=>{
 const bank=JSON.parse(readFileSync(new URL('../src/data/vocabulary-enriched.json',import.meta.url),'utf8'));
 const ipa=Object.values(bank.entries).flatMap(x=>x.phonetics||[]).map(x=>x.text).filter(Boolean);
 const converted=ipa.filter(p=>pronunciationGuide(p));
 assert.ok(converted.length/ipa.length>.90,'expected >90% supported source transcriptions');
 assert.ok(converted.every(p=>/^[a-z ·]+$/i.test(respelling(p))));
});

test('curated daily lessons have readable pronunciation guides before the dictionary is generated',()=>{for(const band of [0,1,2])for(let day=1;day<=12;day++){const words=dailyLessonSet(band,day).words;assert.equal(words.length,10);assert.ok(words.every(w=>pronunciationGuide(w.ipa)),words.filter(w=>!pronunciationGuide(w.ipa)).map(w=>w.word).join(', '));}});
