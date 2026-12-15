import test from 'node:test';
import assert from 'node:assert/strict';
import {speechDecision} from '../src/features/live-coach/microphone.js';

test('silence does not upload an empty speech turn',()=>{
  assert.equal(speechDecision({started:0,lastVoice:0,now:8000,level:0}).action,'wait');
  assert.equal(speechDecision({started:0,lastVoice:0,now:9000,level:0}).action,'restart');
});
test('a spoken turn ends only after the trailing silence',()=>{
  const first=speechDecision({started:0,lastVoice:0,now:80,level:.06});
  const second=speechDecision({started:0,now:160,level:.06,...first});
  assert.equal(second.voicedMs,160);
  assert.equal(speechDecision({started:0,lastVoice:160,now:1200,level:0,voicedMs:160}).action,'wait');
  assert.equal(speechDecision({started:0,lastVoice:160,now:1260,level:0,voicedMs:160}).action,'send');
});
test('long speech turns remain bounded',()=>{
  assert.equal(speechDecision({started:0,lastVoice:23920,now:24000,level:.06,voicedMs:20000}).action,'send');
});
