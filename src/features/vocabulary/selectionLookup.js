import {localWordLookup} from '../../lib/localWordLookup.js';
import {request} from '../../lib/api.js';
import {dictionaryShardPath} from '../../lib/dictionaryShard.js';
const shards=new Map(),pending=new Map();
async function loadShard(word){
 const path=dictionaryShardPath(word);
 if(shards.has(path))return shards.get(path);
 if(pending.has(path))return pending.get(path);
 const job=(async()=>{
  const response=await fetch(path,{signal:AbortSignal.timeout(6000)});
  if(!response.ok||!response.headers.get('content-type')?.includes('json'))throw Error('Bundled dictionary unavailable');
  const data=await response.json();
  if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid dictionary shard');
  if(shards.size>=12)shards.delete(shards.keys().next().value);
  shards.set(path,data);return data;
 })();
 pending.set(path,job);try{return await job;}finally{pending.delete(path);}
}
const complete=entry=>entry?.senses?.length&&entry.phonetics?.some(p=>p.text);
export async function selectionLookup(word){
 const editorial=localWordLookup(word);
 if(editorial)return editorial;
 // The same curated content that appears in Daily Practice must be searchable.
 try{
  const {dailyWordLookup}=await import('../../config/dailyLessonLibrary.js');
  const row=dailyWordLookup(word);
  if(row)return {source:'editorial',senses:[{part:word==='compelling'?'adjective':'',definition:row.meaning,example:row.example}],phonetics:[{text:row.ipa,accent:'US'}],license:null};
 }catch{/* Continue with static dictionary. */}
 let local=null;
 try{local=localWordLookup(word,await loadShard(word));if(complete(local))return local;}catch{}
 // Preserve existing vocabulary coverage if a static asset is not available.
 try{
  const {default:compiled}=await import('../../data/vocabulary-enriched.json');
  const found=localWordLookup(word,compiled.entries||{});
  if(complete(found))return found;
  if(!local)local=found;
 }catch{}
 try{
  const live=await request('/api/word-lookup/'+encodeURIComponent(word));
  if(!local)return live;
  return {...local,phonetics:local.phonetics?.length?local.phonetics:live.phonetics||[],senses:local.senses?.length?local.senses:live.senses||[],license:live.license||local.license};
 }catch(error){if(local)return local;throw error;}
}
