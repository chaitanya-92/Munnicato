import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {dictionaryShard,SHARD_COUNT} from '../src/lib/dictionaryShard.js';
import {curatedDictionaryWords} from '../src/config/dailyLessonLibrary.js';
import {WORDS} from '../src/config/dailyLearning.js';
import {SOURCE_VERSION,parseIpa,extractSenses,compileEntry,coverage} from './vocabulary-compiler.mjs';
const root=new URL('../',import.meta.url);
const target=new URL('src/data/vocabulary-enriched.json',root);
const report=new URL('public/vocabulary-coverage.json',root);
const license=new URL('public/vocabulary-licenses.txt',root);
const headwords=JSON.parse(await readFile(new URL('src/data/ngsl-headwords.json',root),'utf8'));
const curated=new Map(WORDS.map(x=>[x.word.toLowerCase(),x]));
const words=[...new Set([...headwords,...curated.keys()])];
const allowed=new Set(words);
const WORDSET='https://raw.githubusercontent.com/wordset/wordset-dictionary/4503bfafbe4556361a296b9d368c18168dfb56c3/';
const IPA='https://raw.githubusercontent.com/open-dict-data/ipa-dict/972cd67dd5f96bc5660e28070cde26e3928abcd7/';
const CMU='https://raw.githubusercontent.com/cmusphinx/cmudict/74790861f652b15e4ac49015a90074ad62a27690/';
const cacheDir=new URL('.vocabulary-source-cache/',root);
await mkdir(cacheDir,{recursive:true});
async function download(url,key){
 const file=new URL(key,cacheDir);
 try{return await readFile(file,'utf8');}catch{}
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(45000),redirect:'error'});
   if(!response.ok)throw Error('HTTP '+response.status);
   const content=await response.text();
   if(!content.length||content.length>20_000_000)throw Error('Invalid source length');
   await atomic(file,content);
   return content;
  }catch(error){if(attempt===2)throw Error('Could not retrieve '+key+': '+error.message);}
 }
}
async function atomic(file,value){
 const temp=new URL(file.href+'.tmp');
 await writeFile(temp,value,'utf8');await rename(temp,file);
}
const letters=[...new Set(words.map(w=>w[0]).filter(c=>/^[a-z]$/.test(c)))];
const definitions=new Map(),wideDefinitions=new Map();
for(let start=0;start<letters.length;start+=4){
 await Promise.all(letters.slice(start,start+4).map(async letter=>{
  const raw=await download(WORDSET+'data/'+letter+'.json','wordset-4503-'+letter+'.json');
  const parsed=JSON.parse(raw);
  for(const [key,entry] of Object.entries(parsed)){
   const word=key.toLowerCase();
   const senses=extractSenses(entry);
   if(allowed.has(word))definitions.set(word,senses);
   if(word.length<=48&&/^[a-z]+(?:['-][a-z]+)*$/.test(word)&&senses.length)wideDefinitions.set(word,senses);
  }
 }));
}
const [ipaText,wordsetLicense,ipaLicense,cmuLicense]=await Promise.all([
 download(IPA+'data/en_US.txt','ipa-972cd67-us.txt'),download(WORDSET+'LICENSE','wordset-4503-license.txt'),download(IPA+'LICENSE','ipa-972cd67-license.txt'),download(CMU+'LICENSE','cmu-747908-license.txt')
]);
const ipa=parseIpa(ipaText,new Set([...allowed,...wideDefinitions.keys()]));
const entries=Object.fromEntries(words.map(w=>[w,compileEntry(w,definitions.get(w),ipa.get(w),curated.get(w))]));
const stats=coverage(entries);
console.log('Vocabulary coverage:',JSON.stringify(Object.fromEntries(Object.entries(stats).filter(([,v])=>typeof v==='number'))));
// Do not publish a mostly empty dictionary or assign incomplete lessons.
if(stats.meaningAndIpa<2000||stats.dailyReady<30)throw Error('Vocabulary coverage below minimum: '+JSON.stringify({meaningAndIpa:stats.meaningAndIpa,dailyReady:stats.dailyReady}));
// Build an independent, lazy-loaded dictionary for selected text. Keep the
// learning bank and initial JS bundle unchanged. Only one shard is fetched per lookup.
const shardDir=new URL('public/word-dictionary/v1/',root);
await mkdir(shardDir,{recursive:true});
const shards=Array.from({length:SHARD_COUNT},()=>Object.create(null));
let widePronunciation=0;
for(const [word,senses] of wideDefinitions){
 const entry=compileEntry(word,senses,ipa.get(word));
 if(entry.phonetics.length)widePronunciation++;
 shards[dictionaryShard(word)][word]={senses:entry.senses.slice(0,3).map(s=>({part:s.part,definition:s.definition.slice(0,500),example:s.example.slice(0,400)})),phonetics:entry.phonetics.slice(0,2).map(p=>({text:p.text,accent:p.accent}))};
}
// Include every curated daily word even if it is absent from Wordset.
for(const row of curatedDictionaryWords()){
 const word=row.word.toLowerCase();
 if(!/^[a-z]+(?:['-][a-z]+)*$/.test(word)||word.length>48)continue;
 const bucket=shards[dictionaryShard(word)],old=bucket[word];
 bucket[word]={senses:[{part:'',definition:row.meaning,example:row.example||''},...(old?.senses||[]).filter(s=>s.definition!==row.meaning)].slice(0,3),phonetics:[{text:row.ipa,accent:'US'}]};
}
if(wideDefinitions.size<20000||widePronunciation<10000)throw Error('Quick Dictionary source coverage below minimum');
await Promise.all(shards.map((data,i)=>atomic(new URL(i+'.json',shardDir),JSON.stringify(data)+'\n')));
console.log('Quick Dictionary coverage:',wideDefinitions.size,'definitions;',widePronunciation,'with IPA');
await atomic(target,JSON.stringify({version:SOURCE_VERSION,entries})+'\n');
await atomic(report,JSON.stringify({version:SOURCE_VERSION,...stats,quickDictionary:{headwords:shards.reduce((n,s)=>n+Object.keys(s).length,0),withIpa:shards.reduce((n,s)=>n+Object.values(s).filter(e=>e.phonetics.length).length,0)}},null,2)+'\n');
await atomic(license,'Munnicato vocabulary data: adapted Wordset data (definitions/examples), including Quick Dictionary static shards, ipa-dict (US IPA), CMUdict (upstream pronunciation data), NGSL headwords and original curated lessons.\nSources: '+WORDSET+' '+IPA+' '+CMU+'\nWordset/NGSL-derived data CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/\n\n'+wordsetLicense+'\n\n'+ipaLicense+'\n\n'+cmuLicense+'\n');
