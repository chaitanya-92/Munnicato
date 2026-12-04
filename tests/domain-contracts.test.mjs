import test from 'node:test';
import assert from 'node:assert/strict';
import {DOMAIN_ROOTS,domainForRoute} from '../src/config/domainOwnership.js';
import {WORKSPACE_SUBROUTES} from '../src/config/workspaceSubroutes.js';
import {domainPath,ownedRouteFromPath} from '../packages/contracts/src/domainPaths.ts';
import {writePracticeHandoff,consumePracticeHandoff,clearPracticeHandoff,decodeExercise} from '../packages/contracts/src/practiceHandoff.ts';
const exercise={mode:'impromptu',label:'Daily practice',prompt:'Explain a useful habit'};
function storage(){const entries=new Map();return {getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key),entries};}
test('all owned routes round-trip through future domain prefixes',()=>{
 for(const route of [...Object.values(DOMAIN_ROOTS).flat(),...WORKSPACE_SUBROUTES.map(x=>x.id),'topics']){
  const domain=domainForRoute(route);
  const path=domainPath(route);
  assert.ok(path,route);
  if(domain!=='core')assert.equal(ownedRouteFromPath(domain,path),route==='topics'?'studio':route);
 }
 for(const path of ['/learn/admin','/learn/../admin','/learn/%2fadmin','/learn//vocabulary','/learn/vocabulary?x=1','/learning/vocabulary'])assert.equal(ownedRouteFromPath('learning',path),null);
 assert.equal(domainPath('https://evil.example'),null);
});
test('a practice exercise survives one verified same-account handoff only',()=>{
 const s=storage();
 assert.equal(writePracticeHandoff(s,'user-a','audio',exercise,1000),'voice');
 assert.deepEqual(consumePracticeHandoff(s,'user-a','voice',2000),exercise);
 assert.equal(consumePracticeHandoff(s,'user-a','voice',2001),null);
 for(const [id,route,now] of [['user-b','studio',2000],['user-a','voice',2000],['user-a','studio',301001],['user-a','studio',999]]){
  assert.equal(writePracticeHandoff(s,'user-a','video',exercise,1000),'studio');
  assert.equal(consumePracticeHandoff(s,id,route,now),null);
  assert.equal(s.entries.size,0);
 }
});
test('handoff rejects invalid content and strips unrelated private fields',()=>{
 const s=storage();
 const topic={id:'speaking-001',title:'Speak clearly',category:'Everyday',difficulty:'Easy'};
 const expected={...exercise,speakingTopic:topic};
 assert.deepEqual(decodeExercise({...expected,token:'do-not-store',recording:{secret:'do-not-store'}}),expected);
 assert.equal(writePracticeHandoff(s,'user-a','video',{...expected,transcript:'private text'},1000),'studio');
 assert.ok(![...s.entries.values()][0].includes('private text'));
 clearPracticeHandoff(s);
 assert.equal(s.entries.size,0);
 for(const v of [null,{}, {mode:'admin'},{...exercise,prompt:'x'.repeat(8001)},{...exercise,speakingTopic:{id:'a'}}])assert.equal(decodeExercise(v),null);
 const broken={getItem:()=>'{',removeItem:()=>{},setItem:()=>{throw Error('quota');}};
 assert.equal(writePracticeHandoff(broken,'user-a','audio',exercise,1000),null);
 assert.equal(consumePracticeHandoff(broken,'user-a','voice',2000),null);
});
