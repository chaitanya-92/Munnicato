import test from 'node:test';
import assert from 'node:assert/strict';
import {geminiCoachSetup} from '../server/routes/live-coach.js';
import {pcmBase64,decodePcm,joinTranscript} from '../src/features/live-coach/gemini-session.js';

test('Gemini session setup is server-controlled and audio-only',()=>{
  const setup=geminiCoachSetup({coach:'Priya',mode:'interview',level:'advanced',model:'untrusted',tools:[{}]},{});
  assert.equal(setup.model,'models/gemini-4-live');
  assert.deepEqual(setup.generationConfig.responseModalities,['AUDIO']);
  assert.equal(setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName,'Kore');
  assert.deepEqual(setup.inputAudioTranscription,{});
  assert.deepEqual(setup.outputAudioTranscription,{});
  assert.match(setup.systemInstruction.parts[0].text,/realistic job interview/);
  assert.match(setup.systemInstruction.parts[0].text,/advanced/);
  assert.equal(setup.tools,undefined);
  assert.equal(geminiCoachSetup({}, {GEMINI_LIVE_MODEL:'models/example-live'}).model,'models/example-live');
});
test('PCM conversion preserves signed little-endian audio',()=>{
  const b=new ArrayBuffer(6),v=new DataView(b);
  v.setInt16(0,-32768,true);v.setInt16(2,0,true);v.setInt16(4,16384,true);
  assert.deepEqual([...decodePcm(pcmBase64(b))],[-1,0,.5]);
  assert.equal(joinTranscript('Hello',' there'),'Hello there');
});
