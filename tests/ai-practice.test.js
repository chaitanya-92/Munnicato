import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPracticePrompt, SCENARIOS, AI_PROVIDERS } from '../src/config/aiPractice.js';
test('each scenario builds a conversation prompt with one-question interaction',()=>{
  for(const scenario of SCENARIOS){
    const prompt=buildPracticePrompt({scenario:scenario.value,level:'advanced',duration:'10',language:'Marathi'});
    assert.ok(prompt.includes(scenario.label));
    assert.ok(prompt.includes('Advanced'));
    assert.ok(prompt.includes('Marathi'));
    assert.ok(prompt.includes('10 minutes'));
    assert.ok(prompt.includes('one question at a time'));
  }
});
test('custom context and end-of-session feedback are included',()=>{
  const prompt=buildPracticePrompt({scenario:'custom',context:'Client negotiation',feedback:'end',language:'Other',customLanguage:'Spanish'});
  assert.ok(prompt.includes('Client negotiation'));
  assert.ok(prompt.includes('Spanish'));
  assert.ok(prompt.includes('collect feedback for the end'));
  assert.ok(prompt.includes('Do not invent filler counts'));
});
test('provider destinations are fixed HTTPS homepages, not prompt-bearing URLs',()=>{
  for(const provider of AI_PROVIDERS){const url=new URL(provider.url);assert.equal(url.protocol,'https:');assert.equal(url.search,'');}
});
