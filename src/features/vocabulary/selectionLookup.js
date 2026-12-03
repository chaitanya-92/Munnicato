import {localWordLookup} from '../../lib/localWordLookup.js';
import {request} from '../../lib/api.js';
export async function selectionLookup(word){
 const editorial=localWordLookup(word);
 if(editorial)return editorial;
 try{
  const {default:compiled}=await import('../../data/vocabulary-enriched.json');
  const found=localWordLookup(word,compiled.entries||{});
  if(found)return found;
 }catch{/* A stale or unavailable static chunk must not prevent live lookup. */}
 return request('/api/word-lookup/'+encodeURIComponent(word));
}
