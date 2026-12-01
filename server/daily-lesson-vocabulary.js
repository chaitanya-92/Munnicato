import {readFileSync} from 'node:fs';
import {isPracticeHeadword} from '../src/config/vocabularyPolicy.js';
// Reuse the project's existing compiled dictionary. No new runtime requests.
// Frequency buckets are approximate difficulty guidance, not CEFR certification.
export function dictionaryLessonWords(headwords,entries){
 return headwords.flatMap((word,rank)=>{
  if(!isPracticeHeadword(word,rank)||word.length>24)return [];
  const entry=entries[word],ipa=entry?.phonetics?.find(p=>typeof p.text==='string'&&p.text.trim())?.text;
  if(!ipa||!entry.meaning?.trim()||!entry.example?.trim()||entry.meaning.length>180||entry.example.length>240)return [];
  const band=rank<1000?0:rank<2000?1:2;
  return [{word,ipa:ipa.replace(/^\//,'').replace(/\/$/,''),meaning:entry.meaning,example:entry.example,band,source:'Compiled dictionary'}];
 });
}
let bank;
export function compiledDailyWords(){
 if(bank)return bank;
 try{
  const headwords=JSON.parse(readFileSync(new URL('../src/data/ngsl-headwords.json',import.meta.url),'utf8'));
  const compiled=JSON.parse(readFileSync(new URL('../src/data/vocabulary-enriched.json',import.meta.url),'utf8'));
  bank=dictionaryLessonWords(headwords,compiled.entries||{});
 }catch{bank=[];}
 return bank;
}
