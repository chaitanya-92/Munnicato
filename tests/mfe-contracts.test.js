import test from 'node:test';
import assert from 'node:assert/strict';
const {gameRouteFromPath,routeOwner,pilotPath} = Number(process.versions.node.split('.')[0]) >= 22 ? await import('../packages/contracts/src/index.ts') : {};
test('game deep links resolve only owned routes',{skip:Number(process.versions.node.split('.')[0])<22},()=>{
 assert.equal(gameRouteFromPath('/games'),'playground');
 assert.equal(gameRouteFromPath('/games/leaderboards'),'leaderboards');
 assert.equal(gameRouteFromPath('/games/admin'),undefined);
 assert.equal(gameRouteFromPath('/games/assets/file.js'),undefined);
 assert.equal(routeOwner('speech-pairs'),'studio');
 assert.equal(routeOwner('admin'),'administration');
 assert.equal(pilotPath('playground'),'/games/playground');
 assert.equal(pilotPath('studio'),'/#studio');
});

