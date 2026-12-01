import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyCommunicationWords} from '../src/config/vocabularyPolicy.js';
import {request} from '../src/lib/api.js';

test('daily vocabulary favors communication skills and rotates without duplicate words',()=>{
 const items=[{id:'spin'},{id:'articulate'},{id:'clarify'},{id:'concise'},{id:'context'}];
 const first=dailyCommunicationWords(items,'2026-12-01',2),second=dailyCommunicationWords(items,'2026-12-02',2);
 assert.equal(first.length,2);
 assert.equal(new Set([...first,...second].map(x=>x.id)).size,4);
 assert.ok([...first,...second].every(x=>x.id!=='spin'));
 assert.deepEqual(dailyCommunicationWords(items,'invalid',2),[]);
});
test('daily progress reads are shared only while pending and writes are separate',async()=>{
 const original=globalThis.fetch;
 let calls=0;
 globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({progress:{}})};};
 try{
 const path='/api/daily-practice/2026-12-01';
 const a=request(path),b=request(path);assert.equal(a,b);await a;assert.equal(calls,1);
 await request(path);assert.equal(calls,2);
 await Promise.all([request(path,{method:'PATCH'}),request(path,{method:'PATCH'})]);assert.equal(calls,4);
 }finally{globalThis.fetch=original;}
});
test('malformed successful metadata responses are not silently treated as empty progress',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>({ok:true,json:async()=>{throw Error('invalid JSON');}});
 try{await assert.rejects(request('/api/daily-practice/2026-12-01'),/Unexpected service response/);}finally{globalThis.fetch=original;}
});
