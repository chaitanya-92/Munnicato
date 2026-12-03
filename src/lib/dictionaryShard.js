// Shared by the static compiler and browser. Stable, bounded asset names.
export const SHARD_COUNT=128;
export function dictionaryShard(word){
 let hash=2166136261;
 for(const char of word){hash=Math.imul(hash^char.charCodeAt(0),16777619);}
 return (hash>>>0)%SHARD_COUNT;
}
export function dictionaryShardPath(word){return '/word-dictionary/v1/'+dictionaryShard(word)+'.json';}
