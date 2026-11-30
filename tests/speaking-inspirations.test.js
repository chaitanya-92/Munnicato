import test from 'node:test';
import assert from 'node:assert/strict';
import {SPEAKING_INSPIRATIONS,inspirationExercise} from '../src/config/speakingInspirations.js';
import {isView} from '../src/config/navigation.js';
import {safeDestination} from '../server/auth-policy.js';
test('inspiration catalog has 10 global and 10 Indian profiles with unique IDs and original practice prompts',()=>{
 assert.equal(SPEAKING_INSPIRATIONS.length,20);
 assert.equal(new Set(SPEAKING_INSPIRATIONS.map(p=>p.id)).size,20);
 for(const region of ['India','Global'])assert.equal(SPEAKING_INSPIRATIONS.filter(p=>p.region===region).length,10);
 for(const p of SPEAKING_INSPIRATIONS){assert.equal(new URL(p.url).protocol,'https:');assert.ok(p.observe&&p.exercise&&p.review);assert.ok(inspirationExercise(p).prompt.includes(p.exercise));}
 assert.equal(isView('inspirations'),true);assert.equal(safeDestination('inspirations'),'inspirations');
});
