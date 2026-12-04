import test from 'node:test';
import assert from 'node:assert/strict';
import {gameRouteFromPath,routeOwner,pilotPath} from '../packages/contracts/src/index.ts';
test('game deep links resolve only owned routes',()=>{
 assert.equal(gameRouteFromPath('/games'),'playground');
 assert.equal(gameRouteFromPath('/games/leaderboards'),'leaderboards');
 assert.equal(gameRouteFromPath('/games/admin'),undefined);
 assert.equal(gameRouteFromPath('/games/assets/file.js'),undefined);
 assert.equal(routeOwner('speech-pairs'),'studio');
 assert.equal(routeOwner('admin'),'administration');
 assert.equal(pilotPath('playground'),'/games/playground');
 assert.equal(pilotPath('studio'),'/#studio');
});

