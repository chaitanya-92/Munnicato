import {localWordLookup} from '../src/lib/localWordLookup.js';
import {selectedWord} from '../src/lib/selectedWord.js';
// A fixed upstream and allowlisted headwords prevent arbitrary URL fetching.
import {readFileSync} from 'node:fs';
import {WORDS} from '../src/config/dailyLearning.js';
const headwords=JSON.parse(readFileSync(new URL('../src/data/ngsl-headwords.json',import.meta.url),'utf8'));
const allowed=new Set([...headwords,...WORDS.map(item=>item.word.toLowerCase())]);
const cache=new Map(),pending=new Map();
const MAX_CACHE=1000,MAX_PENDING=24;
export const validWord=word=>typeof word==='string'&&allowed.has(word);
const clean=(value,max=500)=>typeof value==='string'?value.trim().slice(0,max):'';
export function safeAudio(value){
 try{const url=new URL(value?.startsWith('//')?'https:'+value:value);return url.protocol==='https:'&&!url.username&&!url.password&&['api.dictionaryapi.dev','upload.wikimedia.org'].includes(url.hostname)?url.href:null;}catch{return null;}
}
function safeLicense(value){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='creativecommons.org'&&!url.username&&!url.password?url.href:null;}catch{return null;}}
export function normalizeEntry(raw){
 const entries=Array.isArray(raw)?raw:[];
 const senses=[],phonetics=[];
 let license=null;
 for(const entry of entries.slice(0,8)){
  license ||= safeLicense(entry.license?.url);
  const candidates=Array.isArray(entry.phonetics)?entry.phonetics:[];
  for(const p of [...candidates,{text:entry.phonetic}]){
   const text=clean(p?.text,100),audio=safeAudio(p?.audio);
   if((text||audio)&&!phonetics.some(item=>item.text===text&&item.audio===audio))phonetics.push({text,audio,license:safeLicense(p?.license?.url)});
  }
  for(const meaning of (Array.isArray(entry.meanings)?entry.meanings:[])){
   const part=clean(meaning?.partOfSpeech,40);
   const definitions=Array.isArray(meaning?.definitions)?meaning.definitions:[];
   for(const d of definitions.slice(0,2)){
    const definition=clean(d?.definition);
    if(definition&&!senses.some(s=>s.definition===definition))senses.push({part,definition,example:clean(d.example,400)});
   }
  }
 }
 return {phonetics:phonetics.slice(0,6),senses:senses.slice(0,8),license};
}
export async function lookupWord(word,fetcher=fetch,selected=false){
 if(!(selected?typeof word==='string'&&selectedWord(word)===word:validWord(word)))throw Object.assign(new Error('Word is not in the learning library.'),{status:404});
 const hit=cache.get(word);
 if(hit&&hit.expires>Date.now())return hit.value;
 if(pending.has(word))return pending.get(word);
 if(pending.size>=MAX_PENDING)throw Object.assign(new Error('Dictionary is busy. Please retry.'),{status:503});
 const job=(async()=>{
  const response=await fetcher('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:AbortSignal.timeout(6500),redirect:'error',headers:{Accept:'application/json'}});
  if(response.status===404)return {phonetics:[],senses:[],license:null};
  if(!response.ok)throw Object.assign(new Error('Dictionary is temporarily unavailable.'),{status:503});
  const raw=await response.text();
  if(raw.length>1000000)throw Error('Dictionary response exceeds limit');
  const value=normalizeEntry(JSON.parse(raw));
  if(cache.size>=MAX_CACHE)cache.delete(cache.keys().next().value);
  cache.set(word,{value,expires:Date.now()+24*60*60*1000});
  return value;
 })();
 pending.set(word,job);
 try{return await job;}finally{pending.delete(word);}
}
let compiledEntries;
function bundledEntries(){
 if(compiledEntries)return compiledEntries;
 try{compiledEntries=JSON.parse(readFileSync(new URL('../src/data/vocabulary-enriched.json',import.meta.url),'utf8')).entries||{};}catch{compiledEntries={};}
 return compiledEntries;
}
export async function lookupSelectedWord(word,fetcher=fetch){
 if(typeof word!=='string'||selectedWord(word)!==word)throw Object.assign(Error('Select one English word.'),{status:400});
 const local=localWordLookup(word,bundledEntries());if(local)return local;
 return lookupWord(word,fetcher,true);
}
const selectionQuota=new Map();
function allowSelectionLookup(uid){
 const now=Date.now(),old=selectionQuota.get(uid);
 if(old&&old.until>now){if(old.count>=60)return false;old.count++;return true;}
 if(selectionQuota.size>=2000)for(const [key,value] of selectionQuota)if(value.until<=now)selectionQuota.delete(key);
 if(selectionQuota.size>=2000&&!selectionQuota.has(uid))return false;
 selectionQuota.set(uid,{until:now+60000,count:1});return true;
}
export function registerDictionaryRoutes(app,guard){
 app.get('/api/word-lookup/:word',guard,async(req,res)=>{
  const word=req.params.word;
  if(!selectedWord(word)||selectedWord(word)!==word)return res.status(400).json({error:'Select one English word.'});
  if(!allowSelectionLookup(req.session.user.id))return res.status(429).json({error:'Too many dictionary lookups. Try again shortly.'});
  try{res.set('Cache-Control','private, no-store').json(await lookupSelectedWord(word));}
  catch(error){console.warn('[dictionary] Live word lookup failed:',error?.name||'Error',Number.isInteger(error?.status)?error.status:'upstream');res.status(503).json({error:'Dictionary lookup is temporarily unavailable. Please retry.'});}
 });
 app.get('/api/dictionary/:word',guard,async(req,res)=>{
  const word=req.params.word.toLowerCase();
  try{res.json(await lookupWord(word));}
  catch(error){res.status(error.status===404?404:503).json({error:error.status===404?error.message:'Dictionary lookup is temporarily unavailable. Please retry.'});}
 });
}
