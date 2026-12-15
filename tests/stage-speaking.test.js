import test from 'node:test';
import assert from 'node:assert/strict';
import {PACKS} from '../src/config/coachPersonas.js';
import {STAGE_EXPRESSIONS,stageExpressionsFor} from '../src/config/stageExpressions.js';
import {geminiCoachSetup,coachMessages} from '../server/routes/live-coach.js';
test('every stage scenario has at least five distinct practice phrases',()=>{const pack=PACKS.find(p=>p.id==='stage');assert.equal(pack.scenarios.length,14);assert.equal(STAGE_EXPRESSIONS.length,12);for(const s of pack.scenarios)assert.ok(new Set(stageExpressionsFor(s.id)).size>=5);});
test('stage phrases reach both coaching engines',()=>{const body={mode:'stage-check',history:[{role:'user',content:'Hello'}]};assert.match(geminiCoachSetup(body,{}).systemInstruction.parts[0].text,/Can you hear me at the back/);assert.match(coachMessages(body)[0].content,/Can everyone hear me clearly/);});
