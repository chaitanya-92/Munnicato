import test from 'node:test';
import assert from 'node:assert/strict';
import {readTourStep,tourPath,settingsPath,readSettingsCategory} from '../src/config/pilotHandoff.js';
test('cross-domain tour handoff validates the step against its destination',()=>{
 assert.equal(tourPath('/games/playground',10),'/games/playground?tour=10');
 assert.equal(tourPath('/#insights',11),'/?tour=11#insights');
 assert.equal(readTourStep('?tour=10','playground'),10);
 assert.equal(readTourStep('?tour=11','insights'),11);
 for(const query of ['?tour=99','?tour=-1','?tour=NaN','?tour=1.5','?tour=11',''])assert.equal(readTourStep(query,'playground'),null);
 assert.equal(settingsPath('appearance'),'/?settings=appearance#settings');
 assert.equal(readSettingsCategory('?settings=appearance','settings'),'appearance');
 assert.equal(readSettingsCategory('?settings=appearance','studio'),null);
 assert.equal(settingsPath('https://evil.example'),'/#settings');
});
