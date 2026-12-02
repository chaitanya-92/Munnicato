import test from 'node:test';
import assert from 'node:assert/strict';
import {studioMotionPolicy,STUDIO_TIMING} from '../src/components/motion/studioMotionPolicy.js';

test('default motion timing matches the shared interaction contract',()=>{
 const policy=studioMotionPolicy(70);
 assert.equal(policy.disabled,false);
 for(const [name,ms] of Object.entries(STUDIO_TIMING)){
  assert.equal(policy.css['--studio-'+name],ms+'ms');
  assert.equal(policy.duration(ms),ms/1000);
 }
});
test('zero intensity and operating-system reduced motion override every timing',()=>{
 for(const policy of [studioMotionPolicy(0),studioMotionPolicy(100,true),studioMotionPolicy(-1)]){
  assert.equal(policy.disabled,true);
  assert.ok(Object.values(policy.css).every(v=>v==='0ms'));
  assert.equal(policy.duration(200),0);
 }
});
test('intensity is bounded and invalid values use the default',()=>{
 assert.equal(studioMotionPolicy(999).amount,100);
 assert.equal(studioMotionPolicy('invalid').amount,70);
 assert.ok(studioMotionPolicy(30).duration(180)<studioMotionPolicy(70).duration(180));
});
