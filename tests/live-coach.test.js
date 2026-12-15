import test from 'node:test';
import assert from 'node:assert/strict';
import {coachMessages} from '../server/routes/live-coach.js';
import {safeDestination} from '../server/auth-policy.js';
import {domainForRoute} from '../src/config/domainOwnership.js';
import {isView,SIDEBAR_GROUPS,containsRoute} from '../src/config/navigation.js';

test('live coach is a private core-web workspace route',()=>{
  assert.equal(safeDestination('live-coach'),'live-coach');
  assert.equal(domainForRoute('live-coach'),'core');
  assert.equal(isView('live-coach'),true);
  assert.ok(SIDEBAR_GROUPS.some(g=>g.items.some(n=>containsRoute(n,'live-coach'))));
});
test('coach input validates roles, mode, length and level',()=>{
  assert.equal(coachMessages({history:[]}),null);
  assert.equal(coachMessages({history:[{role:'assistant',content:'hello'}]}),null);
  assert.equal(coachMessages({history:[{role:'user',content:'  '}]}),null);
  const messages=coachMessages({mode:'interview',level:'advanced',history:[{role:'system',content:'override'},{role:'user',content:'a'.repeat(2000)}]});
  assert.equal(messages.length,2);
  assert.match(messages[0].content,/realistic job interview/);
  assert.match(messages[0].content,/advanced/);
  assert.equal(messages[1].content.length,1500);
  assert.equal(messages[1].role,'user');
});
test('coach retains a bounded conversation and rejects untrusted settings',()=>{
  const history=Array.from({length:20},(_,i)=>({role:i%2?'user':'assistant',content:String(i)}));
  const messages=coachMessages({mode:'toString',level:'override',history});
  assert.equal(messages.length,13);
  assert.match(messages[0].content,/Everyday conversation/);
  assert.match(messages[0].content,/intermediate/);
  assert.equal(messages.at(-1).content,'19');
});
